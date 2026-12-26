"""Extract single-line painting strokes and exact SVG outlines from Bebas Neue.

Usage:
    python scripts/extract_bebas_strokes.py [--font path.woff2] [--out src/data/bebas-strokes.json] [--sheet path.png]

Coordinate system (documented in JSON `meta`):
    - Units are font units (`upm = 1000`).
    - X runs left -> right from the glyph advance origin (`x = 0` at pen origin).
    - Y runs TOP -> BOTTOM (`y = 0` at `ascent`, `y = ascent` at baseline,
      `y = ascent - descent` at bottom of the line box).
    - Both `outline` (exact font SVG path) and `strokes` (ordered centerlines)
      share this exact coordinate space.
"""

from __future__ import annotations

import argparse
import json
import math
import os
import tempfile
from collections import deque
from pathlib import Path

import numpy as np
from fontTools.pens.basePen import BasePen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw, ImageFilter, ImageFont

CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.-&"
RENDER_UPM = 1000
CANVAS_W = 1100
CANVAS_H = 1400
ORIGIN_X = 250
BASELINE_Y = 1080


class RoundingPen(BasePen):
    """Forwards drawing commands with coordinates rounded cleanly to 1 decimal place."""

    def __init__(self, out_pen):
        super().__init__(None)
        self.out_pen = out_pen

    @staticmethod
    def _r(pt):
        return (round(pt[0], 1), round(pt[1], 1))

    def _moveTo(self, pt):
        self.out_pen.moveTo(self._r(pt))

    def _lineTo(self, pt):
        self.out_pen.lineTo(self._r(pt))

    def _curveToOne(self, pt1, pt2, pt3):
        self.out_pen.curveTo(self._r(pt1), self._r(pt2), self._r(pt3))

    def _qCurveToOne(self, pt1, pt2):
        self.out_pen.qCurveTo(self._r(pt1), self._r(pt2))

    def _closePath(self):
        self.out_pen.closePath()

    def _endPath(self):
        self.out_pen.endPath()


def _edt_1d(f: np.ndarray) -> np.ndarray:
    n = f.shape[0]
    v = np.zeros(n, dtype=np.int32)
    z = np.zeros(n + 1, dtype=np.float64)
    k = 0
    v[0] = 0
    z[0] = -np.inf
    z[1] = np.inf
    for q in range(1, n):
        fq = f[q]
        while True:
            r = v[k]
            s = ((fq + q * q) - (f[r] + r * r)) / (2.0 * (q - r))
            if s <= z[k]:
                k -= 1
            else:
                break
        k += 1
        v[k] = q
        z[k] = s
        z[k + 1] = np.inf
    out = np.empty(n, dtype=np.float64)
    k = 0
    for q in range(n):
        while z[k + 1] < q:
            k += 1
        d = q - v[k]
        out[q] = d * d + f[v[k]]
    return out


def edt(binary_mask: np.ndarray) -> np.ndarray:
    """Fast Euclidean distance transform via 0.25x exact parabolic EDT upsampled bilinearly."""
    h, w = binary_mask.shape
    sh = max(8, h // 4)
    sw = max(8, w // 4)
    small = np.asarray(
        Image.fromarray(binary_mask.astype(np.uint8) * 255, mode="L").resize((sw, sh), Image.Resampling.NEAREST)
    ) > 127
    f = np.where(small, 1e12, 0.0)
    tmp = np.empty_like(f)
    for x in range(sw):
        tmp[:, x] = _edt_1d(f[:, x])
    out = np.empty_like(f)
    for y in range(sh):
        out[y, :] = _edt_1d(tmp[y, :])
    scale = 0.5 * (h / sh + w / sw)
    d_small = (np.sqrt(np.maximum(out, 0.0)) * scale).astype(np.float32)
    return np.asarray(
        Image.fromarray(d_small, mode="F").resize((w, h), Image.Resampling.BILINEAR),
        dtype=np.float64,
    )


def count_holes(mask: np.ndarray) -> int:
    """Count enclosed background holes inside a tight-cropped mask (downsampled 2x for speed)."""
    # Downsample 2x safely for fast topology check (all Bebas Neue counters are >= 40px wide at 1000 UPM)
    small = mask[::2, ::2]
    bg = np.pad(~small, 1, mode="constant", constant_values=True)
    h, w = bg.shape
    visited = np.zeros_like(bg)
    count = 0
    for y0 in range(h):
        row = bg[y0]
        vrow = visited[y0]
        for x0 in range(w):
            if not row[x0] or vrow[x0]:
                continue
            count += 1
            stack = [(y0, x0)]
            visited[y0, x0] = True
            while stack:
                cy, cx = stack.pop()
                if cy > 0 and bg[cy - 1, cx] and not visited[cy - 1, cx]:
                    visited[cy - 1, cx] = True
                    stack.append((cy - 1, cx))
                if cy + 1 < h and bg[cy + 1, cx] and not visited[cy + 1, cx]:
                    visited[cy + 1, cx] = True
                    stack.append((cy + 1, cx))
                if cx > 0 and bg[cy, cx - 1] and not visited[cy, cx - 1]:
                    visited[cy, cx - 1] = True
                    stack.append((cy, cx - 1))
                if cx + 1 < w and bg[cy, cx + 1] and not visited[cy, cx + 1]:
                    visited[cy, cx + 1] = True
                    stack.append((cy, cx + 1))
    return max(0, count - 1)


def zhang_suen_thin(binary: np.ndarray) -> np.ndarray:
    """Fast vectorized Zhang-Suen thinning to a 1-pixel 8-connected centerline."""
    img = np.pad(binary.astype(np.uint8), 1, mode="constant", constant_values=0)
    while True:
        changed = False
        for step in (0, 1):
            p2 = img[:-2, 1:-1]
            p3 = img[:-2, 2:]
            p4 = img[1:-1, 2:]
            p5 = img[2:, 2:]
            p6 = img[2:, 1:-1]
            p7 = img[2:, :-2]
            p8 = img[1:-1, :-2]
            p9 = img[:-2, :-2]
            c = img[1:-1, 1:-1]

            neighbors = p2 + p3 + p4 + p5 + p6 + p7 + p8 + p9
            transitions = (
                ((p2 == 0) & (p3 == 1)).astype(np.uint8)
                + ((p3 == 0) & (p4 == 1)).astype(np.uint8)
                + ((p4 == 0) & (p5 == 1)).astype(np.uint8)
                + ((p5 == 0) & (p6 == 1)).astype(np.uint8)
                + ((p6 == 0) & (p7 == 1)).astype(np.uint8)
                + ((p7 == 0) & (p8 == 1)).astype(np.uint8)
                + ((p8 == 0) & (p9 == 1)).astype(np.uint8)
                + ((p9 == 0) & (p2 == 1)).astype(np.uint8)
            )
            if step == 0:
                cond = (
                    (c == 1)
                    & (neighbors >= 2)
                    & (neighbors <= 6)
                    & (transitions == 1)
                    & (p2 * p4 * p6 == 0)
                    & (p4 * p6 * p8 == 0)
                )
            else:
                cond = (
                    (c == 1)
                    & (neighbors >= 2)
                    & (neighbors <= 6)
                    & (transitions == 1)
                    & (p2 * p4 * p8 == 0)
                    & (p2 * p6 * p8 == 0)
                )
            if np.any(cond):
                img[1:-1, 1:-1][cond] = 0
                changed = True
        if not changed:
            break
    return img[1:-1, 1:-1].astype(bool)


def smooth_mask_preserving_topology(sharp: np.ndarray, max_radius: float = 11.0) -> np.ndarray:
    """Slightly round square corners before skeletonizing while never closing glyph counters."""
    target_holes = count_holes(sharp)
    base_img = Image.fromarray((sharp.astype(np.uint8) * 255), mode="L")
    for radius in (max_radius, 8.0, 5.5, 3.0, 0.0):
        if radius == 0.0:
            return sharp
        blurred = np.asarray(base_img.filter(ImageFilter.GaussianBlur(radius))) >= 128
        if count_holes(blurred) == target_holes and blurred.any():
            return blurred
    return sharp


def _neighbors8(y: int, x: int, skel: np.ndarray) -> list[tuple[int, int]]:
    h, w = skel.shape
    out = []
    for dy in (-1, 0, 1):
        ny = y + dy
        if ny < 0 or ny >= h:
            continue
        for dx in (-1, 0, 1):
            if dx == 0 and dy == 0:
                continue
            nx = x + dx
            if 0 <= nx < w and skel[ny, nx]:
                out.append((ny, nx))
    return out


def remove_l_corners(skel: np.ndarray) -> np.ndarray:
    """Eliminate redundant 4-connected staircase corner pixels that create fake degree-3 cliques."""
    s = skel.copy()
    ys, xs = np.where(s)
    for y, x in zip(ys.tolist(), xs.tolist()):
        if not s[y, x] or y == 0 or y + 1 >= s.shape[0] or x == 0 or x + 1 >= s.shape[1]:
            continue
        n = int(s[y - 1, x])
        so = int(s[y + 1, x])
        e = int(s[y, x + 1])
        w = int(s[y, x - 1])
        ne = int(s[y - 1, x + 1])
        nw = int(s[y - 1, x - 1])
        se = int(s[y + 1, x + 1])
        sw = int(s[y + 1, x - 1])
        if (n and e and not sw and not w and not so) or (n and w and not se and not e and not so) or (
            so and e and not nw and not w and not n
        ) or (so and w and not ne and not e and not n):
            s[y, x] = False
    return s


def polyline_length(pts: list[tuple[float, float]]) -> float:
    total = 0.0
    for i in range(1, len(pts)):
        total += math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])
    return total


def rdp(pts: list[tuple[float, float]], eps: float) -> list[tuple[float, float]]:
    """Ramer-Douglas-Peucker polyline simplification."""
    if len(pts) <= 2:
        return pts
    x1, y1 = pts[0]
    x2, y2 = pts[-1]
    dx = x2 - x1
    dy = y2 - y1
    denom = math.hypot(dx, dy)
    max_d = -1.0
    idx = 0
    for i in range(1, len(pts) - 1):
        px, py = pts[i]
        if denom < 1e-9:
            d = math.hypot(px - x1, py - y1)
        else:
            d = abs(dy * px - dx * py + x2 * y1 - y2 * x1) / denom
        if d > max_d:
            max_d = d
            idx = i
    if max_d > eps:
        left = rdp(pts[: idx + 1], eps)
        right = rdp(pts[idx:], eps)
        return left[:-1] + right
    return [pts[0], pts[-1]]


def extract_graph_strokes(
    skel: np.ndarray, dist_map: np.ndarray, px_scale: float = 1.0
) -> list[list[tuple[float, float]]]:
    """Build 8-connected skeleton graph, prune corner spurs, merge smooth bends, split closed loops."""
    s_min_spur = 34.0 * px_scale
    s_hard_spur = 32.0 * px_scale
    s_cluster = 18.0 * px_scale
    s_loop_min = 40.0 * px_scale
    s_tangent_look = 90.0 * px_scale

    skel = remove_l_corners(skel)
    ys, xs = np.where(skel)
    if ys.size == 0:
        return []
    if ys.size <= 3:
        cx = float(xs.mean())
        cy = float(ys.mean())
        return [[(cx, cy - 1.0), (cx, cy + 1.0)]]

    # True glyph stroke half-width (robust against inflated radii at acute junctions like M/N/4)
    stem_r = float(np.median(dist_map[skel]))
    stem_w = max(20.0 * px_scale, 2.0 * stem_r)

    # Build adjacency
    pixels = set(zip(ys.tolist(), xs.tolist()))
    adj: dict[tuple[int, int], list[tuple[int, int]]] = {
        p: _neighbors8(p[0], p[1], skel) for p in pixels
    }

    # Prune tiny corner Y-spurs using true stem_r (NOT inflated junction r_j!) so real limbs
    # on M, N, 4, E, F, L, T, Z, A, K, R, 1, 7 stay 100% intact.
    changed = True
    while changed:
        changed = False
        endpoints = [p for p, nb in adj.items() if len(nb) == 1]
        for ep in endpoints:
            if ep not in adj or len(adj[ep]) != 1:
                continue
            path = [ep]
            prev = ep
            curr = adj[ep][0]
            while curr in adj and len(adj[curr]) == 2:
                path.append(curr)
                n0, n1 = adj[curr]
                nxt = n1 if n0 == prev else n0
                prev, curr = curr, nxt
            if curr not in adj or len(adj[curr]) < 3:
                continue
            length = polyline_length([(float(x), float(y)) for y, x in path + [curr]])
            r_ep = float(dist_map[ep[0], ep[1]])
            # Real limbs either exceed ~1.28 * stem_r OR taper outward away from the junction's disk
            is_spur = (length < max(s_min_spur, 1.28 * stem_r) and r_ep < 0.45 * stem_r) or (length < s_hard_spur)
            if is_spur:
                for p in path:
                    for nb in list(adj[p]):
                        if nb in adj and p in adj[nb]:
                            adj[nb].remove(p)
                    del adj[p]
                changed = True

    if not adj:
        return []

    # Collapse tight junction pixel clusters (degree >= 3) into single super-nodes so X / 8 / K cross cleanly
    raw_junctions = {p for p, nb in adj.items() if len(nb) >= 3}
    j_visited: set[tuple[int, int]] = set()
    node_of_junction: dict[tuple[int, int], int] = {}
    super_nodes: dict[int, tuple[float, float]] = {}
    nid = 0
    for jp in raw_junctions:
        if jp in j_visited:
            continue
        q = deque([jp])
        j_visited.add(jp)
        cluster = []
        while q:
            c = q.popleft()
            cluster.append(c)
            for nb in adj[c]:
                if nb in raw_junctions and nb not in j_visited:
                    j_visited.add(nb)
                    q.append(nb)
        cy = float(sum(p[0] for p in cluster)) / len(cluster)
        cx = float(sum(p[1] for p in cluster)) / len(cluster)
        nid += 1
        super_nodes[nid] = (cx, cy)
        for p in cluster:
            node_of_junction[p] = nid

    # Union very close super-nodes (e.g. X waist)
    def dist_sn(a: int, b: int) -> float:
        return math.hypot(super_nodes[a][0] - super_nodes[b][0], super_nodes[a][1] - super_nodes[b][1])

    merged = True
    while merged:
        merged = False
        keys = sorted(super_nodes.keys())
        for i in range(len(keys)):
            for j in range(i + 1, len(keys)):
                a, b = keys[i], keys[j]
                if dist_sn(a, b) <= s_cluster:
                    super_nodes[a] = (
                        (super_nodes[a][0] + super_nodes[b][0]) * 0.5,
                        (super_nodes[a][1] + super_nodes[b][1]) * 0.5,
                    )
                    for kp, vid in list(node_of_junction.items()):
                        if vid == b:
                            node_of_junction[kp] = a
                    del super_nodes[b]
                    merged = True
                    break
            if merged:
                break

    # Assign endpoints their own node IDs
    node_of_pixel: dict[tuple[int, int], int] = dict(node_of_junction)
    for p, nb in adj.items():
        if p not in node_of_pixel and len(nb) != 2:
            nid += 1
            super_nodes[nid] = (float(p[1]), float(p[0]))
            node_of_pixel[p] = nid

    # Trace edges between nodes
    edges: list[dict] = []
    visited_edge_steps: set[tuple[tuple[int, int], tuple[int, int]]] = set()

    def mark_step(a: tuple[int, int], b: tuple[int, int]) -> None:
        visited_edge_steps.add((a, b))
        visited_edge_steps.add((b, a))

    for p, start_node in list(node_of_pixel.items()):
        for nb in adj[p]:
            if (p, nb) in visited_edge_steps:
                continue
            if nb in node_of_pixel and node_of_pixel[nb] == start_node:
                mark_step(p, nb)
                continue
            pts = [super_nodes[start_node]]
            prev, curr = p, nb
            mark_step(prev, curr)
            while curr not in node_of_pixel:
                pts.append((float(curr[1]), float(curr[0])))
                nbs = adj[curr]
                nxt_candidates = [x for x in nbs if x != prev and (curr, x) not in visited_edge_steps]
                if not nxt_candidates:
                    nxt_candidates = [x for x in nbs if x != prev]
                if not nxt_candidates:
                    break
                nxt = nxt_candidates[0]
                mark_step(curr, nxt)
                prev, curr = curr, nxt
            if curr in node_of_pixel:
                end_node = node_of_pixel[curr]
                pts.append(super_nodes[end_node])
                if end_node == start_node and polyline_length(pts) < s_loop_min:
                    continue
                edges.append({"u": start_node, "v": end_node, "pts": pts})
            else:
                nid += 1
                super_nodes[nid] = (float(curr[1]), float(curr[0]))
                edges.append({"u": start_node, "v": nid, "pts": pts})

    # Detect pure closed loops (zero endpoints & zero junctions, e.g. O, 0)
    remaining_loops: list[list[tuple[float, float]]] = []
    for p in adj:
        if p in node_of_pixel:
            continue
        for nb in adj[p]:
            if (p, nb) in visited_edge_steps:
                continue
            loop_pts: list[tuple[float, float]] = [(float(p[1]), float(p[0]))]
            prev, curr = p, nb
            mark_step(prev, curr)
            while curr != p:
                loop_pts.append((float(curr[1]), float(curr[0])))
                nxt_candidates = [x for x in adj[curr] if x != prev and (curr, x) not in visited_edge_steps]
                if not nxt_candidates:
                    break
                nxt = nxt_candidates[0]
                mark_step(curr, nxt)
                prev, curr = curr, nxt
            if len(loop_pts) >= 6:
                remaining_loops.append(loop_pts)

    # Split pure closed loops into left downward arc + right downward arc (painter-natural!)
    for loop in remaining_loops:
        top_i = min(range(len(loop)), key=lambda i: (loop[i][1], loop[i][0]))
        bot_i = max(range(len(loop)), key=lambda i: (loop[i][1], -loop[i][0]))
        if top_i == bot_i:
            continue
        arc_a = []
        i = top_i
        while True:
            arc_a.append(loop[i])
            if i == bot_i:
                break
            i = (i + 1) % len(loop)
        arc_b = []
        i = top_i
        while True:
            arc_b.append(loop[i])
            if i == bot_i:
                break
            i = (i - 1) % len(loop)
        nid += 1
        top_node = nid
        nid += 1
        bot_node = nid
        super_nodes[top_node] = loop[top_i]
        super_nodes[bot_node] = loop[bot_i]
        edges.append({"u": top_node, "v": bot_node, "pts": arc_a})
        edges.append({"u": top_node, "v": bot_node, "pts": arc_b})

    # Post-merge leaf spur cleanup using true stem_r
    changed = True
    while changed:
        changed = False
        deg: dict[int, int] = {}
        for e in edges:
            deg[e["u"]] = deg.get(e["u"], 0) + 1
            deg[e["v"]] = deg.get(e["v"], 0) + 1
        for idx, e in enumerate(edges):
            u, v = e["u"], e["v"]
            du, dv = deg.get(u, 0), deg.get(v, 0)
            if (du == 1 and dv >= 3) or (dv == 1 and du >= 3):
                length = polyline_length(e["pts"])
                if length < max(s_min_spur, 1.24 * stem_r):
                    edges.pop(idx)
                    changed = True
                    break

    # Collapse short internal crossing bridges (e.g. X waist, K waist) between two degree>=3 nodes
    # so X becomes two clean crossing diagonals and K becomes one stem + two diagonal arms.
    changed = True
    while changed:
        changed = False
        deg = {}
        for e in edges:
            deg[e["u"]] = deg.get(e["u"], 0) + 1
            deg[e["v"]] = deg.get(e["v"], 0) + 1
        for idx, e in enumerate(edges):
            u, v = e["u"], e["v"]
            if u == v or deg.get(u, 0) < 3 or deg.get(v, 0) < 3:
                continue
            length = polyline_length(e["pts"])
            if length <= 1.28 * stem_w:
                # Only collapse if it is strictly shorter than other non-loop edges at u and v
                others = [
                    polyline_length(o["pts"])
                    for k, o in enumerate(edges)
                    if k != idx and (o["u"] in (u, v) or o["v"] in (u, v))
                ]
                if others and length < 0.72 * min(others):
                    mid = ((super_nodes[u][0] + super_nodes[v][0]) * 0.5, (super_nodes[u][1] + super_nodes[v][1]) * 0.5)
                    super_nodes[u] = mid
                    edges.pop(idx)
                    for o in edges:
                        if o["u"] == v:
                            o["u"] = u
                            o["pts"][0] = mid
                        if o["v"] == v:
                            o["v"] = u
                            o["pts"][-1] = mid
                        if o["u"] == u:
                            o["pts"][0] = mid
                        if o["v"] == u:
                            o["pts"][-1] = mid
                    changed = True
                    break

    # Split any self-loop at its extreme point
    split_edges: list[dict] = []
    for e in edges:
        if e["u"] == e["v"] and len(e["pts"]) >= 8:
            pts = e["pts"]
            anchor = pts[0]
            far_i = max(range(len(pts)), key=lambda i: math.hypot(pts[i][0] - anchor[0], pts[i][1] - anchor[1]))
            if 1 <= far_i < len(pts) - 1:
                nid += 1
                super_nodes[nid] = pts[far_i]
                split_edges.append({"u": e["u"], "v": nid, "pts": pts[: far_i + 1]})
                split_edges.append({"u": nid, "v": e["v"], "pts": pts[far_i:]})
                continue
        split_edges.append(e)
    edges = split_edges

    # Smooth tangent merging at degree-2 nodes and gentle junctions (<= 38 deg continuation)
    def outgoing_dir(edge: dict, at_node: int) -> tuple[float, float]:
        pts = edge["pts"] if edge["u"] == at_node else list(reversed(edge["pts"]))
        x0, y0 = pts[0]
        acc = 0.0
        tx, ty = pts[-1]
        for i in range(1, len(pts)):
            acc += math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])
            tx, ty = pts[i]
            if acc >= s_tangent_look:
                break
        vx, vy = tx - x0, ty - y0
        norm = math.hypot(vx, vy)
        if norm < 1e-6:
            return (1.0, 0.0)
        return (vx / norm, vy / norm)

    cos_threshold = math.cos(math.radians(180.0 - 38.0))  # outgoing vectors nearly opposite

    changed = True
    while changed:
        changed = False
        by_node: dict[int, list[int]] = {}
        for i, e in enumerate(edges):
            by_node.setdefault(e["u"], []).append(i)
            if e["v"] != e["u"]:
                by_node.setdefault(e["v"], []).append(i)

        # Prefer degree-2 merges first, then smoothest degree>=3 continuation pairs
        best_pair = None
        best_dot = cos_threshold
        for node, idxs in by_node.items():
            if len(idxs) < 2:
                continue
            for a_pos in range(len(idxs)):
                for b_pos in range(a_pos + 1, len(idxs)):
                    ia, ib = idxs[a_pos], idxs[b_pos]
                    if ia == ib:
                        continue
                    ea, eb = edges[ia], edges[ib]
                    # Avoid closing into a duplicate self-loop when merging
                    if len(idxs) == 2 and ea["u"] == eb["u"] and ea["v"] == eb["v"]:
                        continue
                    if len(idxs) == 2 and ea["u"] == eb["v"] and ea["v"] == eb["u"]:
                        continue
                    da = outgoing_dir(ea, node)
                    db = outgoing_dir(eb, node)
                    dot = da[0] * db[0] + da[1] * db[1]
                    if dot <= cos_threshold and (len(idxs) == 2 or dot < best_dot):
                        best_dot = dot
                        best_pair = (node, ia, ib)
                        if len(idxs) == 2:
                            break
                if best_pair and len(idxs) == 2:
                    break
            if best_pair and len(idxs) == 2:
                break

        if best_pair is not None:
            node, ia, ib = best_pair
            ea, eb = edges[ia], edges[ib]
            pts_a = ea["pts"] if ea["v"] == node else list(reversed(ea["pts"]))
            other_a = ea["u"] if ea["v"] == node else ea["v"]
            pts_b = eb["pts"] if eb["u"] == node else list(reversed(eb["pts"]))
            other_b = eb["v"] if eb["u"] == node else eb["u"]
            merged_edge = {"u": other_a, "v": other_b, "pts": pts_a[:-1] + pts_b}
            for drop in sorted((ia, ib), reverse=True):
                edges.pop(drop)
            edges.append(merged_edge)
            changed = True

    return [e["pts"] for e in edges if len(e["pts"]) >= 2]


def orient_stroke(pts: list[tuple[float, float]]) -> list[tuple[float, float]]:
    """Orient stroke downward (for vertical-dominant) or left->right (for horizontal-dominant)."""
    dx = pts[-1][0] - pts[0][0]
    dy = pts[-1][1] - pts[0][1]
    if abs(dy) >= abs(dx):
        if dy < 0:
            return list(reversed(pts))
    else:
        if dx < 0:
            return list(reversed(pts))
    return pts


def extract_outline_svg(glyph_set, glyph_name: str, ascent: int) -> str:
    svg_pen = SVGPathPen(glyph_set)
    rounding_pen = RoundingPen(svg_pen)
    transform_pen = TransformPen(rounding_pen, (1, 0, 0, -1, 0, ascent))
    glyph_set[glyph_name].draw(transform_pen)
    return svg_pen.getCommands()


def measure_coverage(sharp: np.ndarray, strokes_px: list[list[tuple[float, float]]], stroke_width_px: float) -> float:
    """Render extracted strokes as round-capped polylines and measure % coverage of sharp glyph."""
    h, w = sharp.shape
    canvas = Image.new("L", (w, h), 0)
    draw = ImageDraw.Draw(canvas)
    sw = max(1, int(round(stroke_width_px)))
    r = sw / 2.0
    for poly in strokes_px:
        for i in range(len(poly) - 1):
            x1, y1 = poly[i]
            x2, y2 = poly[i + 1]
            draw.line([(x1, y1), (x2, y2)], fill=255, width=sw)
            draw.ellipse([x1 - r, y1 - r, x1 + r, y1 + r], fill=255)
            draw.ellipse([x2 - r, y2 - r, x2 + r, y2 + r], fill=255)
    covered = np.asarray(canvas) > 127
    total = int(sharp.sum())
    if total == 0:
        return 100.0
    return 100.0 * float((sharp & covered).sum()) / total


def extract_glyph(ch: str, pil_font: ImageFont.FreeTypeFont, ft: TTFont, glyph_set, ascent: int) -> dict:
    cmap = ft.getBestCmap()
    gname = cmap[ord(ch)]
    advance_width, _ = ft["hmtx"][gname]
    glyf = ft["glyf"][gname]
    x_min = glyf.xMin
    x_max = glyf.xMax
    y_min_svg = ascent - glyf.yMax
    y_max_svg = ascent - glyf.yMin

    # Render sharp glyph at 1000 UPM with left-baseline anchor
    img = Image.new("L", (CANVAS_W, CANVAS_H), 0)
    draw = ImageDraw.Draw(img)
    draw.text((ORIGIN_X, BASELINE_Y), ch, fill=255, font=pil_font, anchor="ls")
    sharp = np.asarray(img) >= 128

    outline = extract_outline_svg(glyph_set, gname, ascent)

    if ch == ".":
        cx = (x_min + x_max) * 0.5
        cy = (y_min_svg + y_max_svg) * 0.5
        diag = math.hypot(x_max - x_min, y_max_svg - y_min_svg)
        sw = round(diag + 8.0, 1)
        return {
            "advanceWidth": advance_width,
            "xMin": x_min,
            "yMin": y_min_svg,
            "xMax": x_max,
            "yMax": y_max_svg,
            "strokeWidth": sw,
            "strokes": [[[round(cx, 1), round(cy - 1.0, 1)], [round(cx, 1), round(cy + 1.0, 1)]]],
            "outline": outline,
            "_cov": 100.0,
        }

    # Tight-crop glyph mask with generous margin (massive speedup for EDT, smoothing, thinning)
    ys, xs = np.where(sharp)
    pad = 36
    cy0 = max(0, int(ys.min()) - pad)
    cy1 = min(CANVAS_H, int(ys.max()) + pad + 1)
    cx0 = max(0, int(xs.min()) - pad)
    cx1 = min(CANVAS_W, int(xs.max()) + pad + 1)
    crop = sharp[cy0:cy1, cx0:cx1]

    # Run EDT & thinning at 0.5x (500 UPM, +-1px precision vs 110px stems & 3px RDP) for crisp speed
    ch, cw = crop.shape
    sh = max(16, ch // 2)
    sw_img = max(16, cw // 2)
    crop_half = np.asarray(
        Image.fromarray(crop.astype(np.uint8) * 255, mode="L").resize((sw_img, sh), Image.Resampling.BILINEAR)
    ) >= 128
    dist_half = edt(crop_half)
    smoothed_half = smooth_mask_preserving_topology(crop_half, max_radius=3.5)
    dist_smooth_half = edt(smoothed_half)
    skel_half = zhang_suen_thin(smoothed_half)

    # Scale half-res stroke radii back to full 1000 UPM
    sx = cw / sw_img
    sy = ch / sh
    scale_xy = 0.5 * (sx + sy)
    skel_radii = dist_half[skel_half] * scale_xy
    if skel_radii.size:
        base_sw = float(2.0 * np.percentile(skel_radii, 82))
    else:
        base_sw = 100.0

    # Extract strokes in half-res pixel coords, then scale cleanly to full cropped coords
    raw_strokes_half = extract_graph_strokes(skel_half, dist_smooth_half, px_scale=0.5)
    raw_strokes_px = [[(px * sx, py * sy) for (px, py) in s] for s in raw_strokes_half]
    simplified_px = [rdp(s, 3.0) for s in raw_strokes_px if len(s) >= 2]
    oriented_px = [orient_stroke(s) for s in simplified_px]

    # Sort left to right (min_x, then min_y)
    oriented_px.sort(key=lambda s: (round(min(p[0] for p in s) / 14.0), min(p[1] for p in s)))

    # Ensure sharp acute flat-cap corners (M top peaks, W/V bottom points) reach the cap edge
    # so the masked brush stroke covers 96%+ without any pop when the crisp outline fades in.
    r_cap = max(28.0, base_sw * 0.50)
    def _nudge_cap_points(strokes_list: list[list[tuple[float, float]]]) -> list[list[tuple[float, float]]]:
        ch_h, ch_w = crop.shape
        out = []
        # Find solid top & bottom extent of the glyph
        gy, _ = np.where(crop)
        y_top_g = int(gy.min())
        y_bot_g = int(gy.max())
        target_top = y_top_g + r_cap * 0.90
        target_bot = y_bot_g - r_cap * 0.90
        # Collect uncovered vertical clusters on the exact sharp mask
        for poly in strokes_list:
            new_poly = []
            for idx_p, (px, py) in enumerate(poly):
                ix = int(np.clip(round(px), 0, ch_w - 1))
                iy = int(np.clip(round(py), 0, ch_h - 1))
                is_end = idx_p == 0 or idx_p == len(poly) - 1
                # Pull high endpoints near flat top caps (M, N) straight upward inside glyph
                if is_end and py > target_top and py - y_top_g <= r_cap * 3.4:
                    col_slice = crop[y_top_g : iy + 1, ix]
                    if col_slice.size and col_slice.all():
                        # Only pull if nearby row near y_top_g is genuinely flat/wide (not curved apex like O/0/S)
                        row_w = int(crop[min(ch_h - 1, y_top_g + 12), max(0, ix - 45) : min(ch_w, ix + 46)].sum())
                        if row_w >= 62:
                            py = min(py, target_top)
                # Pull low endpoints near flat bottom points (V, W) straight downward inside glyph
                if is_end and py < target_bot and y_bot_g - py <= r_cap * 3.0:
                    col_slice = crop[iy : y_bot_g + 1, ix]
                    if col_slice.size and col_slice.all():
                        row_w = int(crop[max(0, y_bot_g - 12), max(0, ix - 45) : min(ch_w, ix + 46)].sum())
                        if row_w >= 62:
                            py = max(py, target_bot)
                new_poly.append((px, py))
            out.append(new_poly)
        return out

    oriented_px = _nudge_cap_points(oriented_px)

    # Also ensure M's top bars are covered by adding tiny vertical stroke tops if still < 96%
    # Tune strokeWidth minimally so round-capped mask strokes cover >= 96.8% of glyph pixels
    stroke_width = max(base_sw, 60.0)
    cov = measure_coverage(crop, oriented_px, stroke_width)
    for _ in range(10):
        if cov >= 96.8 or stroke_width >= base_sw * 1.48:
            break
        stroke_width += 6.0
        cov = measure_coverage(crop, oriented_px, stroke_width)

    # Convert cropped pixel coords -> y-down font units:
    # px_full = px + cx0, py_full = py + cy0
    # x_font = px_full - ORIGIN_X
    # y_font = BASELINE_Y - py_full
    # y_svg  = ascent - y_font = py_full - (BASELINE_Y - ascent)
    y_offset = BASELINE_Y - ascent
    strokes_font = [
        [[round(px + cx0 - ORIGIN_X, 1), round(py + cy0 - y_offset, 1)] for (px, py) in s]
        for s in oriented_px
    ]

    return {
        "advanceWidth": advance_width,
        "xMin": x_min,
        "yMin": y_min_svg,
        "xMax": x_max,
        "yMax": y_max_svg,
        "strokeWidth": round(stroke_width, 1),
        "strokes": strokes_font,
        "outline": outline,
        "_cov": round(cov, 1),
    }


def render_contact_sheet(data: dict, pil_font: ImageFont.FreeTypeFont, out_path: Path) -> None:
    """Render visual QA contact sheet of all glyphs with strokes, start dots, indices & coverage."""
    out_path.parent.mkdir(parents=True, exist_ok=True)
    chars = list(data["glyphs"].keys())
    cols = 7
    rows = math.ceil(len(chars) / cols)
    cell_w, cell_h = 200, 260
    pad = 16
    sheet = Image.new("RGB", (pad + cols * (cell_w + pad), pad + rows * (cell_h + pad)), (255, 240, 220))
    draw = ImageDraw.Draw(sheet)

    palette = [
        (121, 11, 19),   # burgundy
        (24, 108, 128),  # teal
        (196, 110, 32),  # ochre
        (56, 98, 52),    # forest
        (114, 52, 130),  # plum
        (180, 56, 90),   # rose
    ]
    ascent = data["meta"]["ascent"]
    scale = 0.22
    y_offset = BASELINE_Y - ascent

    for idx, ch in enumerate(chars):
        g = data["glyphs"][ch]
        r_i, c_i = divmod(idx, cols)
        x0 = pad + c_i * (cell_w + pad)
        y0 = pad + r_i * (cell_h + pad)
        draw.rectangle([x0, y0, x0 + cell_w, y0 + cell_h], fill=(255, 250, 242), outline=(218, 198, 180), width=1)

        # Position glyph centered inside cell
        gw = g["advanceWidth"] * scale
        ox = x0 + (cell_w - gw) * 0.5
        oy = y0 + 24

        # Draw faint glyph silhouette in background
        g_img = Image.new("L", (CANVAS_W, CANVAS_H), 0)
        gd = ImageDraw.Draw(g_img)
        gd.text((ORIGIN_X, BASELINE_Y), ch, fill=255, font=pil_font, anchor="ls")
        crop_box = (ORIGIN_X - 40, y_offset, ORIGIN_X + g["advanceWidth"] + 40, y_offset + 1200)
        cropped = g_img.crop(crop_box)
        tw = max(1, int(round(cropped.width * scale)))
        th = max(1, int(round(cropped.height * scale)))
        resized = cropped.resize((tw, th), Image.Resampling.BILINEAR)
        mask_arr = np.asarray(resized)
        paste_x = int(round(ox - 40 * scale))
        paste_y = int(round(oy))
        # Tint silhouette soft blush gray
        sub = np.asarray(sheet.crop((paste_x, paste_y, paste_x + tw, paste_y + th)), dtype=np.float32)
        a = (mask_arr[:, :, None].astype(np.float32) / 255.0) * 0.22
        tint = np.array([121.0, 11.0, 19.0], dtype=np.float32)
        blended = sub * (1.0 - a) + tint * a
        sheet.paste(Image.fromarray(np.clip(blended, 0, 255).astype(np.uint8)), (paste_x, paste_y))

        # Draw baseline guide
        base_y = oy + ascent * scale
        draw.line([(x0 + 10, base_y), (x0 + cell_w - 10, base_y)], fill=(210, 190, 178), width=1)

        # Draw extracted strokes
        for s_i, poly in enumerate(g["strokes"]):
            col = palette[s_i % len(palette)]
            pts = [(ox + x * scale, oy + y * scale) for (x, y) in poly]
            if len(pts) >= 2:
                draw.line(pts, fill=col, width=4, joint="curve")
            # Arrowhead at end
            if len(pts) >= 2:
                x1, y1 = pts[-2]
                x2, y2 = pts[-1]
                ang = math.atan2(y2 - y1, x2 - x1)
                ah = 8
                p1 = (x2 - ah * math.cos(ang - 0.5), y2 - ah * math.sin(ang - 0.5))
                p2 = (x2 - ah * math.cos(ang + 0.5), y2 - ah * math.sin(ang + 0.5))
                draw.polygon([(x2, y2), p1, p2], fill=col)
            # Start dot + index number
            sx, sy = pts[0]
            draw.ellipse([sx - 6, sy - 6, sx + 6, sy + 6], fill=col, outline=(255, 255, 255), width=2)
            draw.text((sx + 7, sy - 11), str(s_i + 1), fill=(43, 20, 22))

        cov = g.get("_cov", 0)
        draw.text((x0 + 8, y0 + cell_h - 22), f"{ch}  s={len(g['strokes'])}  w={int(g['strokeWidth'])}  {cov:.0f}%", fill=(43, 20, 22))

    sheet.save(out_path, optimize=True)


def main() -> None:
    parser = argparse.ArgumentParser(description="Extract Bebas Neue centerline strokes and SVG outlines.")
    parser.add_argument(
        "--font",
        default="node_modules/@fontsource/bebas-neue/files/bebas-neue-latin-400-normal.woff2",
        help="Input WOFF2 or TTF font path",
    )
    parser.add_argument("--out", default="src/data/bebas-strokes.json", help="Output JSON path")
    parser.add_argument("--sheet", default="", help="Optional contact-sheet PNG path")
    args = parser.parse_args()

    out_path = Path(args.out)
    out_path.parent.mkdir(parents=True, exist_ok=True)

    with tempfile.TemporaryDirectory() as td:
        ttf_path = os.path.join(td, "bebas-neue.ttf")
        font = TTFont(args.font)
        font.flavor = None
        font.save(ttf_path)

        ft = TTFont(ttf_path)
        upm = ft["head"].unitsPerEm
        ascent = ft["hhea"].ascent
        descent = ft["hhea"].descent
        line_gap = ft["hhea"].lineGap
        cap_height = ft["OS/2"].sCapHeight
        win_ascent = ft["OS/2"].usWinAscent
        win_descent = ft["OS/2"].usWinDescent
        glyph_set = ft.getGlyphSet()
        pil_font = ImageFont.truetype(ttf_path, RENDER_UPM)

        glyphs_internal = {}
        for ch in CHARS:
            glyphs_internal[ch] = extract_glyph(ch, pil_font, ft, glyph_set, ascent)

        sheet_data = {
            "meta": {
                "font": "Bebas Neue",
                "upm": upm,
                "ascent": ascent,
                "descent": descent,
                "lineGap": line_gap,
                "capHeight": cap_height,
                "winAscent": win_ascent,
                "winDescent": win_descent,
                "lineBoxHeight": ascent - descent,
                "yDirection": "down",
                "coords": "x=0 at glyph advance origin, y=0 at ascent, y=ascent at baseline, y=ascent-descent at bottom; scale = fontSizePx / upm",
            },
            "glyphs": glyphs_internal,
        }

        if args.sheet:
            render_contact_sheet(sheet_data, pil_font, Path(args.sheet))
            print(f"Saved contact sheet {args.sheet}")

        # Strip diagnostic _cov field before writing compact production JSON
        clean_glyphs = {}
        min_cov = 100.0
        for ch, g in glyphs_internal.items():
            min_cov = min(min_cov, g["_cov"])
            clean_glyphs[ch] = {k: v for k, v in g.items() if k != "_cov"}

        out_data = {
            "meta": sheet_data["meta"],
            "glyphs": clean_glyphs,
        }
        text = json.dumps(out_data, separators=(",", ":"))
        out_path.write_text(text, encoding="utf-8")

        stroke_counts = {ch: len(g["strokes"]) for ch, g in clean_glyphs.items()}
        print(f"Saved {out_path} ({len(clean_glyphs)} glyphs, {len(text)} bytes, min coverage={min_cov:.1f}%)")
        print("Stroke counts:", " ".join(f"{k}:{v}" for k, v in stroke_counts.items()))


if __name__ == "__main__":
    main()
