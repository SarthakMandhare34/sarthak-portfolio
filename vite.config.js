/**
 * @file vite.config.js
 * @description Vite 8 Configuration for Pure Vanilla HTML/CSS/JavaScript Portfolio
 *
 * PURPOSE:
 * Configures Vite to serve and build the application using standard web technologies:
 * 1. server: Configures the local development server to run on port 3000 across all
 *    network interfaces (0.0.0.0) with Hot Module Replacement (HMR) enabled.
 */

import { defineConfig } from 'vite';

export default defineConfig({
  // ──────────────── DEV SERVER CONFIGURATION ────────────────
  server: {
    // Port 3000 for standard local development
    port: 3000,
    // Host 0.0.0.0 allows testing on local area network devices (phones, tablets)
    host: '0.0.0.0',
    // Disable intrusive full-screen error overlays for a cleaner development experience
    hmr: {
      overlay: false,
    },
  },
});
