"""Create transparent studio portrait cutout and aligned pencil-sketch portrait.

Usage:
    python scripts/make_portrait.py [input_path] [--out-dir public/images] [--preview path.png]

Outputs (in --out-dir):
    me-cutout.png  (RGBA PNG, flood-fill removed backdrop, decontaminated hair edge)
    me-sketch.png  (RGBA PNG, exact same dimensions and alpha mask as me-cutout.png)
"""

from __future__ import annotations

import argparse
from collections import deque
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter


def _edt_1d(f: np.ndarray) -> np.ndarray:
    """Exact 1D squared Euclidean distance transform (Felzenszwalb-Huttenlocher)."""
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


def euclidean_distance_transform(binary_mask: np.ndarray) -> np.ndarray:
    """Return exact Euclidean distance to nearest False pixel for every pixel."""
    inf = 1e12
    f = np.where(binary_mask, inf, 0.0)
    h, w = f.shape
    tmp = np.empty_like(f)
    for x in range(w):
        tmp[:, x] = _edt_1d(f[:, x])
    out = np.empty_like(f)
    for y in range(h):
        out[y, :] = _edt_1d(tmp[y, :])
    return np.sqrt(np.maximum(out, 0.0))


def gaussian_blur_rgb(arr: np.ndarray, radius: float) -> np.ndarray:
    """Blur float32 array (H,W) or (H,W,3) using Pillow's fast GaussianBlur."""
    if arr.ndim == 2:
        clipped = np.clip(arr, 0, 255).astype(np.uint8)
        return np.asarray(
            Image.fromarray(clipped, mode="L").filter(ImageFilter.GaussianBlur(radius)),
            dtype=np.float32,
        )
    clipped = np.clip(arr, 0, 255).astype(np.uint8)
    return np.asarray(
        Image.fromarray(clipped, mode="RGB").filter(ImageFilter.GaussianBlur(radius)),
        dtype=np.float32,
    )


def gaussian_blur_float(arr: np.ndarray, sigma: float) -> np.ndarray:
    """Accurate separable Gaussian blur for arbitrary float arrays (no uint8 quantization)."""
    radius = max(1, int(round(3.0 * sigma)))
    xs = np.arange(-radius, radius + 1, dtype=np.float32)
    kernel = np.exp(-(xs * xs) / (2.0 * sigma * sigma))
    kernel /= kernel.sum()

    def _conv_axis(data: np.ndarray, axis: int) -> np.ndarray:
        padded = np.pad(
            data,
            [(radius, radius) if i == axis else (0, 0) for i in range(data.ndim)],
            mode="edge",
        )
        return np.apply_along_axis(
            lambda v: np.convolve(v, kernel, mode="valid"),
            axis,
            padded,
        )

    # Vectorized separable convolution via sliding window shift-add (much faster than apply_along_axis)
    if arr.ndim == 2:
        p = np.pad(arr, ((0, 0), (radius, radius)), mode="edge")
        h_out = np.zeros_like(arr, dtype=np.float32)
        w = arr.shape[1]
        for i, kv in enumerate(kernel):
            h_out += kv * p[:, i : i + w]
        p2 = np.pad(h_out, ((radius, radius), (0, 0)), mode="edge")
        v_out = np.zeros_like(arr, dtype=np.float32)
        h = arr.shape[0]
        for i, kv in enumerate(kernel):
            v_out += kv * p2[i : i + h, :]
        return v_out

    out = np.empty_like(arr, dtype=np.float32)
    for c in range(arr.shape[2]):
        out[:, :, c] = gaussian_blur_float(arr[:, :, c], sigma)
    return out


def estimate_background_plane(rgb: np.ndarray) -> np.ndarray:
    """Fit a smooth linear RGB backdrop plane from top/left/right border pixels."""
    h, w, _ = rgb.shape
    band = max(8, min(20, min(h, w) // 50))
    samples = []
    coords = []

    top = rgb[:band, :, :]
    top_med = np.median(top.reshape(-1, 3), axis=0)
    upper_h = int(h * 0.65)
    left = rgb[:upper_h, :band, :]
    right = rgb[:upper_h, w - band :, :]

    for region, y0, x0 in ((top, 0, 0), (left, 0, 0), (right, 0, w - band)):
        d = np.linalg.norm(region - top_med, axis=2)
        ys, xs = np.where(d < 22.0)
        if ys.size:
            stride = max(1, ys.size // 4000)
            ys = ys[::stride]
            xs = xs[::stride]
            samples.append(region[ys, xs])
            coords.append(np.stack([(xs + x0) / w, (ys + y0) / h, np.ones_like(xs, dtype=np.float64)], axis=1))

    if not samples:
        bg = np.empty_like(rgb)
        bg[:, :] = top_med
        return bg

    y_vals = np.concatenate(samples, axis=0)
    a_mat = np.concatenate(coords, axis=0)
    coeffs, _, _, _ = np.linalg.lstsq(a_mat, y_vals, rcond=None)

    gx = np.linspace(0.0, 1.0, w, dtype=np.float64)[None, :]
    gy = np.linspace(0.0, 1.0, h, dtype=np.float64)[:, None]
    bg = np.empty_like(rgb, dtype=np.float32)
    for c in range(3):
        bg[:, :, c] = np.clip(coeffs[0, c] * gx + coeffs[1, c] * gy + coeffs[2, c], 0, 255)
    return bg


def sobel_gradient(luma: np.ndarray) -> np.ndarray:
    """Compute Sobel edge magnitude on float luminance array."""
    p = np.pad(luma, 1, mode="edge")
    gx = (
        -p[:-2, :-2] + p[:-2, 2:]
        - 2.0 * p[1:-1, :-2] + 2.0 * p[1:-1, 2:]
        - p[2:, :-2] + p[2:, 2:]
    ) / 4.0
    gy = (
        -p[:-2, :-2] - 2.0 * p[:-2, 1:-1] - p[:-2, 2:]
        + p[2:, :-2] + 2.0 * p[2:, 1:-1] + p[2:, 2:]
    ) / 4.0
    return np.hypot(gx, gy)


def flood_fill_background(rgb: np.ndarray, bg: np.ndarray) -> np.ndarray:
    """BFS flood fill from outer background borders with gradient barrier.

    Crucially does NOT blindly seed the entire bottom edge (which may contain an
    enclosed white shirt collar matching the studio backdrop RGB); only walks
    along the bottom edge contiguously from matching bottom corners.
    """
    h, w, _ = rgb.shape
    diff = rgb - bg
    dist = np.linalg.norm(diff, axis=2)

    luma = 0.299 * rgb[:, :, 0] + 0.587 * rgb[:, :, 1] + 0.114 * rgb[:, :, 2]
    grad = sobel_gradient(luma)

    # Chromatic deviation catches slightly off-hue bright skin/ear rim pixels near backdrop.
    bg_luma = 0.299 * bg[:, :, 0] + 0.587 * bg[:, :, 1] + 0.114 * bg[:, :, 2]
    chroma_diff = np.linalg.norm((rgb - luma[:, :, None]) - (bg - bg_luma[:, :, None]), axis=2)

    seed_thresh = 20.0
    hard_thresh = 16.0
    soft_thresh = 30.0
    grad_thresh = 14.0
    chroma_thresh = 14.0

    is_bg_candidate = (
        (dist <= hard_thresh)
        | ((dist <= soft_thresh) & (grad <= grad_thresh) & (chroma_diff <= chroma_thresh))
    )

    visited = np.zeros((h, w), dtype=bool)
    q: deque[tuple[int, int]] = deque()

    def try_seed(y: int, x: int) -> None:
        if not visited[y, x] and dist[y, x] <= seed_thresh and chroma_diff[y, x] <= chroma_thresh:
            visited[y, x] = True
            q.append((y, x))

    # Top, left, right borders
    for x in range(w):
        try_seed(0, x)
    for y in range(h):
        try_seed(y, 0)
        try_seed(y, w - 1)

    # Bottom border only contiguously from bottom-left and bottom-right corners
    for x in range(w):
        if dist[h - 1, x] <= seed_thresh and chroma_diff[h - 1, x] <= chroma_thresh:
            try_seed(h - 1, x)
        else:
            break
    for x in range(w - 1, -1, -1):
        if dist[h - 1, x] <= seed_thresh and chroma_diff[h - 1, x] <= chroma_thresh:
            try_seed(h - 1, x)
        else:
            break

    while q:
        cy, cx = q.popleft()
        if cy > 0 and not visited[cy - 1, cx] and is_bg_candidate[cy - 1, cx]:
            visited[cy - 1, cx] = True
            q.append((cy - 1, cx))
        if cy + 1 < h and not visited[cy + 1, cx] and is_bg_candidate[cy + 1, cx]:
            visited[cy + 1, cx] = True
            q.append((cy + 1, cx))
        if cx > 0 and not visited[cy, cx - 1] and is_bg_candidate[cy, cx - 1]:
            visited[cy, cx - 1] = True
            q.append((cy, cx - 1))
        if cx + 1 < w and not visited[cy, cx + 1] and is_bg_candidate[cy, cx + 1]:
            visited[cy, cx + 1] = True
            q.append((cy, cx + 1))

    return visited


def keep_largest_component(fg_mask: np.ndarray) -> np.ndarray:
    """Keep only the largest 8-connected foreground component (drops floating specks)."""
    h, w = fg_mask.shape
    labels = np.zeros((h, w), dtype=np.int32)
    best_label = 0
    best_size = 0
    curr_label = 0

    ys, xs = np.where(fg_mask)
    for y0, x0 in zip(ys.tolist(), xs.tolist()):
        if labels[y0, x0] != 0:
            continue
        curr_label += 1
        q: deque[tuple[int, int]] = deque([(y0, x0)])
        labels[y0, x0] = curr_label
        size = 0
        while q:
            cy, cx = q.popleft()
            size += 1
            for ny in (cy - 1, cy, cy + 1):
                if ny < 0 or ny >= h:
                    continue
                for nx in (cx - 1, cx, cx + 1):
                    if nx < 0 or nx >= w:
                        continue
                    if fg_mask[ny, nx] and labels[ny, nx] == 0:
                        labels[ny, nx] = curr_label
                        q.append((ny, nx))
        if size > best_size:
            best_size = size
            best_label = curr_label

    return labels == best_label


def refine_alpha_and_decontaminate(
    rgb: np.ndarray,
    bg: np.ndarray,
    bg_mask: np.ndarray,
) -> tuple[np.ndarray, np.ndarray]:
    """Produce feathered/matted alpha and color-decontaminated RGB."""
    fg_core = keep_largest_component(~bg_mask)
    bg_clean = ~fg_core

    d_in = euclidean_distance_transform(fg_core)
    d_out = euclidean_distance_transform(bg_clean)

    # Confident interior foreground (safe from studio backdrop spill)
    confident_fg = d_in > 5.0
    conf_w = confident_fg.astype(np.float32)

    # Normalized Gaussian extrapolation of local foreground color into the edge band
    sigma = 6.5
    w_blur = gaussian_blur_float(conf_w, sigma)
    f_local = np.empty_like(rgb, dtype=np.float32)
    safe_w = np.maximum(w_blur, 1e-4)
    for c in range(3):
        f_local[:, :, c] = gaussian_blur_float(rgb[:, :, c] * conf_w, sigma) / safe_w

    # Narrow edge band around the silhouette for hair wisps and clean anti-aliasing
    band_fg = d_in <= 5.0
    band_bg = (d_out > 0.0) & (d_out <= 2.5)
    trimap = band_fg | band_bg

    # Color projection matte: I = a * F + (1 - a) * B
    v = f_local - bg
    vv = np.sum(v * v, axis=2)
    dot_iv = np.sum((rgb - bg) * v, axis=2)
    a_proj = np.clip(dot_iv / np.maximum(vv, 200.0), 0.0, 1.0)

    # Smooth thresholds to remove faint JPEG noise while keeping wispy strands
    a_hair = np.clip((a_proj - 0.08) / (0.86 - 0.08), 0.0, 1.0)
    a_hair = a_hair * a_hair * (3.0 - 2.0 * a_hair)

    # Crisp geometric ramp for bright skin/ear/shirt borders so bright rim light stays solid
    a_geom = np.clip(0.5 + (d_in - d_out) / 2.2, 0.0, 1.0)

    f_luma = 0.299 * f_local[:, :, 0] + 0.587 * f_local[:, :, 1] + 0.114 * f_local[:, :, 2]
    # Weight strongly toward color-projection matting on dark hair/suit edges
    hair_weight = np.clip((145.0 - f_luma) / 70.0, 0.0, 1.0)

    alpha = np.where(fg_core, 1.0, 0.0).astype(np.float32)
    # Never expand alpha outward on non-dark background noise unless it actually looks like hair
    a_mix = np.where(
        d_in > 0.0,
        hair_weight * a_hair + (1.0 - hair_weight) * np.maximum(a_geom, a_hair),
        hair_weight * a_hair * np.clip(1.0 - (d_out - 0.5) / 2.5, 0.0, 1.0),
    )
    alpha = np.where(trimap, a_mix, alpha)

    # Guarantee 100% solid interior and 0% far exterior
    alpha = np.where(d_in > 5.0, 1.0, alpha)
    alpha = np.where(d_out > 2.5, 0.0, alpha)
    # Clean tiny edge dust outside 0.04
    alpha = np.where(alpha < 0.04, 0.0, alpha)
    alpha = np.where(alpha > 0.96, 1.0, alpha)

    # Anti-halo decontamination: replace backdrop bleed on semi-transparent boundary pixels
    # without ever blowing bright skin rims upward above local interior color.
    rgb_out = rgb.copy()
    semi = (alpha > 0.0) & (alpha < 1.0)
    a3 = np.maximum(alpha[:, :, None], 0.28)
    unpremult = np.clip((rgb - (1.0 - alpha[:, :, None]) * bg) / a3, 0.0, 255.0)
    # Blend semi-transparent pixels firmly toward extrapolated local interior foreground color
    blend_to_local = np.clip((0.88 - alpha) / 0.72, 0.0, 1.0)[:, :, None] * (
        0.72 + 0.28 * hair_weight[:, :, None]
    )
    decontam = unpremult * (1.0 - blend_to_local) + f_local * blend_to_local
    # Against a bright studio backdrop, edge pixels should never become brighter than interior fg
    bg_bright = bg_luma_check = (0.299 * bg[:, :, 0] + 0.587 * bg[:, :, 1] + 0.114 * bg[:, :, 2])
    bright_bg_mask = semi & (bg_bright > f_luma + 18.0)
    rgb_out[semi] = decontam[semi]
    rgb_out[bright_bg_mask] = np.minimum(rgb_out[bright_bg_mask], f_local[bright_bg_mask] * 1.08 + 4.0)
    dark_edge = semi & (f_luma < 90.0) & (alpha < 0.88)
    rgb_out[dark_edge] = np.minimum(rgb_out[dark_edge], f_local[dark_edge] * 1.12 + 6.0)
    # Gently pull back lingering bright studio-backdrop fringe right on the outer edge of skin/ears
    outer_skin_fringe = (d_in > 0.0) & (d_in <= 2.2) & (f_luma >= 110.0) & (
        np.linalg.norm(rgb - bg, axis=2) < 42.0
    )
    alpha[outer_skin_fringe] = np.minimum(alpha[outer_skin_fringe], 0.15)
    rgb_out[outer_skin_fringe] = f_local[outer_skin_fringe]

    # Also fill strictly-transparent pixels within 4px of foreground with local foreground color
    # to eliminate white/black bilinear filtering fringes when Chrome scales the PNG.
    bleed = (alpha == 0.0) & (d_out <= 4.0)
    rgb_out[bleed] = f_local[bleed]
    rgb_out[(alpha == 0.0) & ~bleed] = 0.0

    # Slight extra safety clamp: remove any tiny semi-transparent skin rim below hair?
    # Already handled by hair_weight!
    return np.clip(rgb_out, 0, 255).astype(np.uint8), np.clip(alpha * 255.0, 0, 255).astype(np.uint8)


def pad_portrait_canvas(
    rgb: np.ndarray,
    alpha: np.ndarray,
    bg_rgb: np.ndarray,
    min_top_pad: int = 58,
) -> tuple[np.ndarray, np.ndarray, np.ndarray]:
    """Ensure clean headroom above the top of hair while keeping suit anchored at bottom."""
    ys, _ = np.where(alpha > 40)
    if ys.size == 0:
        return rgb, alpha, bg_rgb

    y_top = int(ys.min())
    pad_top = max(0, min_top_pad - y_top)
    if pad_top == 0:
        return rgb, alpha, bg_rgb

    h, w, _ = rgb.shape
    new_h = h + pad_top
    out_rgb = np.zeros((new_h, w, 3), dtype=np.uint8)
    out_alpha = np.zeros((new_h, w), dtype=np.uint8)
    out_bg = np.empty((new_h, w, 3), dtype=np.float32)

    out_rgb[pad_top:] = rgb
    out_alpha[pad_top:] = alpha
    out_bg[pad_top:] = bg_rgb
    out_bg[:pad_top] = bg_rgb[:1, :, :]
    return out_rgb, out_alpha, out_bg


def _directional_hatch(h: int, w: int, angle_deg: float, seed: int, length: int = 19) -> np.ndarray:
    """Synthesize subtle directional graphite pencil-hatch texture in [0, 1]."""
    rng = np.random.default_rng(seed)
    # Generate slightly coarse noise, rotate, motion-blur horizontally, rotate back
    diag = int(np.ceil(np.hypot(h, w))) + 32
    noise = rng.normal(0.0, 1.0, (diag, diag)).astype(np.float32)
    # Lightly emphasize fine streaks horizontally before rotating
    noise_img = Image.fromarray(np.clip(noise * 55 + 128, 0, 255).astype(np.uint8), mode="L")
    # Motion blur via separable resize squash + stretch creates crisp sketchy pencil fibers
    squashed = noise_img.resize((max(16, diag // length), diag), resample=Image.Resampling.BILINEAR)
    streaked = squashed.resize((diag, diag), resample=Image.Resampling.BICUBIC)
    rotated = streaked.rotate(angle_deg, resample=Image.Resampling.BICUBIC, expand=False)
    arr = np.asarray(rotated, dtype=np.float32)
    cy = (diag - h) // 2
    cx = (diag - w) // 2
    crop = arr[cy : cy + h, cx : cx + w]
    crop = (crop - crop.mean()) / max(crop.std(), 1e-4)
    return np.clip(0.5 + 0.34 * crop, 0.0, 1.0)


def make_pencil_sketch(
    cutout_rgb: np.ndarray,
    cutout_alpha: np.ndarray,
    orig_bg: np.ndarray,
) -> np.ndarray:
    """Generate an authentic archival graphite sketch sharing the EXACT alpha mask."""
    h, w, _ = cutout_rgb.shape
    a_f = (cutout_alpha.astype(np.float32) / 255.0)[:, :, None]

    # Composite portrait onto studio backdrop before blurs so hair edges never create black halos
    comp = cutout_rgb.astype(np.float32) * a_f + orig_bg * (1.0 - a_f)
    luma = 0.299 * comp[:, :, 0] + 0.587 * comp[:, :, 1] + 0.114 * comp[:, :, 2]

    # Gently open very deep shadow detail so hair strands, tie pattern, and suit lapels read clearly
    l_norm = np.clip(luma / 255.0, 0.0, 1.0)
    l_lifted = (0.86 * np.power(l_norm, 0.78) + 0.14 * l_norm) * 255.0

    # Dual-scale classic Color Dodge sketch extraction
    inv = 255.0 - l_lifted
    blur_fine = gaussian_blur_float(inv, sigma=2.8)
    blur_mid = gaussian_blur_float(inv, sigma=9.5)
    blur_broad = gaussian_blur_float(inv, sigma=22.0)

    dodge_fine = np.minimum(255.0, (l_lifted * 255.0) / np.maximum(255.0 - blur_fine, 1.5))
    dodge_mid = np.minimum(255.0, (l_lifted * 255.0) / np.maximum(255.0 - blur_mid, 1.5))
    dodge_broad = np.minimum(255.0, (l_lifted * 255.0) / np.maximum(255.0 - blur_broad, 1.5))

    sketch_val = (0.44 * dodge_fine + 0.34 * dodge_mid + 0.22 * dodge_broad) / 255.0
    line_ink = np.clip(1.0 - sketch_val, 0.0, 1.0)
    # Sharpen graphite stroke response for crisp eyes, eyebrows, nose, lips, collar seams
    line_ink = np.clip(np.power(line_ink, 0.78) * 1.48, 0.0, 1.0)

    # Tonal charcoal wash keeps hair, suit, tie, and subtle face volume immediately recognizable
    tone_raw = np.clip(1.0 - (l_lifted / 255.0), 0.0, 1.0)
    # Keep bright highlights (shirt collar, forehead specular) clean paper; deepen darks naturally
    tone_wash = np.clip((tone_raw - 0.08) / 0.92, 0.0, 1.0)
    tone_wash = np.power(tone_wash, 1.15)

    # Subtle directional pencil hatching + cross-hatching in mid/deep shadows
    hatch_1 = _directional_hatch(h, w, angle_deg=42.0, seed=17, length=18)
    hatch_2 = _directional_hatch(h, w, angle_deg=-36.0, seed=42, length=15)

    mid_shadow_mask = np.clip((tone_raw - 0.20) / 0.35, 0.0, 1.0)
    deep_shadow_mask = np.clip((tone_raw - 0.50) / 0.30, 0.0, 1.0)

    hatch_ink = (
        mid_shadow_mask * (0.28 * hatch_1)
        + deep_shadow_mask * (0.30 * hatch_2)
    )

    # Fine cotton paper grain
    rng = np.random.default_rng(7)
    paper_grain = gaussian_blur_float(rng.normal(0.0, 1.0, (h, w)).astype(np.float32), sigma=0.75)
    paper_grain = np.clip(paper_grain * 0.045, -0.06, 0.06)

    # Combine crisp line drawing + tonal shading + hatching
    graphite = (
        0.72 * line_ink
        + 0.58 * tone_wash
        + 0.52 * hatch_ink
    )
    # Add light crisp pencil edge accent from Sobel on luminance for extra face definition
    edge_mag = np.clip((sobel_gradient(l_lifted) - 5.0) / 48.0, 0.0, 1.0)
    graphite = np.clip(graphite + 0.30 * edge_mag + paper_grain * (0.35 + 0.65 * graphite), 0.0, 1.0)
    # Final smooth S-curve for rich warm charcoal darks and clean cream-paper highlights
    graphite = np.clip(graphite * 0.96, 0.0, 1.0)

    # Palette: #FAF5EE paper highlight -> #3A2C2D mid graphite -> #2B1416 warm charcoal
    c_paper = np.array([250.0, 245.0, 238.0], dtype=np.float32)
    c_mid = np.array([76.0, 58.0, 59.0], dtype=np.float32)
    c_dark = np.array([43.0, 20.0, 22.0], dtype=np.float32)

    t1 = np.clip(graphite / 0.58, 0.0, 1.0)[:, :, None]
    t2 = np.clip((graphite - 0.58) / 0.42, 0.0, 1.0)[:, :, None]
    sketch_rgb = c_paper * (1.0 - t1) + c_mid * t1
    sketch_rgb = sketch_rgb * (1.0 - t2) + c_dark * t2

    # Keep RGB clean outside transparent zone (matches cutout bilinear edge hygiene)
    sketch_rgb = np.where((cutout_alpha > 0)[:, :, None], sketch_rgb, 0.0)
    out = np.dstack([np.clip(sketch_rgb, 0, 255).astype(np.uint8), cutout_alpha])
    return out


def composite_on_color(rgba: np.ndarray, hex_color: str) -> Image.Image:
    """Alpha-composite an RGBA uint8 array over a solid RGB hex color."""
    hc = hex_color.lstrip("#")
    bg_rgb = np.array([int(hc[0:2], 16), int(hc[2:4], 16), int(hc[4:6], 16)], dtype=np.float32)
    a = (rgba[:, :, 3:4].astype(np.float32)) / 255.0
    rgb = rgba[:, :, :3].astype(np.float32) * a + bg_rgb * (1.0 - a)
    return Image.fromarray(np.clip(rgb, 0, 255).astype(np.uint8), mode="RGB")


def save_preview(cutout_rgba: np.ndarray, sketch_rgba: np.ndarray, out_path: Path) -> None:
    """Render side-by-side diagnostic sheet over #FFFFFF, #FFF0DC, #790B13 + edge crops."""
    out_path.parent.mkdir(parents=True, exist_ok=True)
    bgs = [("#FFFFFF", "White #FFFFFF"), ("#FFF0DC", "Cream #FFF0DC"), ("#790B13", "Burgundy #790B13")]
    tile_w = 340
    h, w, _ = cutout_rgba.shape
    tile_h = int(round(tile_w * (h / w)))
    pad = 20
    label_h = 28

    sheet_w = pad + 3 * (tile_w + pad)
    crop_h = 230
    sheet_h = pad + 2 * (tile_h + label_h + pad) + crop_h + label_h + pad
    sheet = Image.new("RGB", (sheet_w, sheet_h), (235, 228, 218))
    draw = ImageDraw.Draw(sheet)

    for col, (bg_hex, label) in enumerate(bgs):
        x = pad + col * (tile_w + pad)
        c_img = composite_on_color(cutout_rgba, bg_hex).resize((tile_w, tile_h), Image.Resampling.LANCZOS)
        s_img = composite_on_color(sketch_rgba, bg_hex).resize((tile_w, tile_h), Image.Resampling.LANCZOS)
        y1 = pad + label_h
        y2 = y1 + tile_h + pad + label_h
        draw.text((x, pad + 6), f"Cutout — {label}", fill=(43, 20, 22))
        sheet.paste(c_img, (x, y1))
        draw.text((x, y1 + tile_h + pad + 6), f"Sketch — {label}", fill=(43, 20, 22))
        sheet.paste(s_img, (x, y2))

    # Detail zoom crops at row 3: Hair top on #790B13, Ear edge on #FFF0DC, Shirt collar on #790B13
    cy0 = pad + 2 * (tile_h + label_h + pad)
    crops = [
        ("Zoom: Hair edge (#790B13)", composite_on_color(cutout_rgba, "#790B13"), (240, 25, 760, 290)),
        ("Zoom: Ear edge (#FFF0DC)", composite_on_color(cutout_rgba, "#FFF0DC"), (180, 360, 420, 620)),
        ("Zoom: Shirt collar (#790B13)", composite_on_color(cutout_rgba, "#790B13"), (260, 740, 740, h)),
    ]
    for col, (title, img, box) in enumerate(crops):
        x = pad + col * (tile_w + pad)
        draw.text((x, cy0 + 6), title, fill=(43, 20, 22))
        crop = img.crop(box)
        crop.thumbnail((tile_w, crop_h), Image.Resampling.LANCZOS)
        sheet.paste(crop, (x, cy0 + label_h))

    sheet.save(out_path, optimize=True)


def main() -> None:
    parser = argparse.ArgumentParser(description="Create cutout and pencil-sketch portrait PNGs.")
    parser.add_argument(
        "input",
        nargs="?",
        default="public/images/sarthak.jpg",
        help="Input studio portrait path (default: public/images/sarthak.jpg)",
    )
    parser.add_argument("--out-dir", default="public/images", help="Output directory")
    parser.add_argument("--preview", default="", help="Optional diagnostic preview PNG path")
    parser.add_argument("--top-pad", type=int, default=58, help="Minimum top transparent headroom above hair")
    args = parser.parse_args()

    src_path = Path(args.input)
    out_dir = Path(args.out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)

    rgb = np.asarray(Image.open(src_path).convert("RGB"), dtype=np.float32)
    bg_plane = estimate_background_plane(rgb)
    bg_mask = flood_fill_background(rgb, bg_plane)
    cut_rgb, cut_alpha = refine_alpha_and_decontaminate(rgb, bg_plane, bg_mask)
    cut_rgb, cut_alpha, bg_padded = pad_portrait_canvas(cut_rgb, cut_alpha, bg_plane, min_top_pad=args.top_pad)

    cutout_rgba = np.dstack([cut_rgb, cut_alpha])
    sketch_rgba = make_pencil_sketch(cut_rgb, cut_alpha, bg_padded)

    assert cutout_rgba.shape == sketch_rgba.shape, "Cutout and sketch dimensions must match"
    assert np.array_equal(cutout_rgba[:, :, 3], sketch_rgba[:, :, 3]), "Alpha masks must match pixel-for-pixel"

    cutout_path = out_dir / "me-cutout.png"
    sketch_path = out_dir / "me-sketch.png"
    Image.fromarray(cutout_rgba, mode="RGBA").save(cutout_path, optimize=True)
    Image.fromarray(sketch_rgba, mode="RGBA").save(sketch_path, optimize=True)

    fg_pct = 100.0 * float((cut_alpha > 127).mean())
    semi_pct = 100.0 * float(((cut_alpha > 0) & (cut_alpha < 255)).mean())
    ys, xs = np.where(cut_alpha > 127)
    print(f"Saved {cutout_path} ({cutout_rgba.shape[1]}x{cutout_rgba.shape[0]}, {cutout_path.stat().st_size} bytes)")
    print(f"Saved {sketch_path} ({sketch_rgba.shape[1]}x{sketch_rgba.shape[0]}, {sketch_path.stat().st_size} bytes)")
    print(f"Opaque fg: {fg_pct:.1f}%, soft edge: {semi_pct:.2f}%, bbox y=[{ys.min()}..{ys.max()}], x=[{xs.min()}..{xs.max()}]")

    if args.preview:
        preview_path = Path(args.preview)
        save_preview(cutout_rgba, sketch_rgba, preview_path)
        print(f"Saved preview {preview_path}")


if __name__ == "__main__":
    main()
