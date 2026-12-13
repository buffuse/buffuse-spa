# Buffuse SPA

A responsive Buffuse marketing website with an original animated voxel landscape. Blue folder couriers carry file parcels between islands. Visitors can switch between upload, copy, and read scenes, click the world for a greeting, and pause motion.

The supplied Buffuse logo is preserved in `dist/assets/buffuse-logo.png`. The scenes are illustrative and do not call a storage backend or upload visitor files.

## Run locally

Requires Node.js 18 or newer. No packages need to be installed.

```sh
npm run dev
```

Open http://127.0.0.1:4173. Set `PORT` to use another port.

```sh
npm run build
```

The site is already static in `dist/`; the build script checks the required deployment files. Serve that directory with any static host. The server binds to loopback by default.

## Files

- `dist/index.html`: page content and semantic structure
- `dist/style.css`: responsive layout and small CSS animations
- `dist/world.js`: procedural Canvas pixel world and animation
- `dist/app.js`: scene controls, reduced motion, clipboard and feedback
- `scripts/serve.mjs`: dependency-free local preview server

Animation respects `prefers-reduced-motion`, pauses when offscreen or the document is hidden, and has an explicit pause control. Google Fonts are optional; local font fallbacks are provided.

The marketing copy avoids unverified API, compatibility, durability, pricing, or performance claims. Replace introductory copy and add actual documentation links when the product's public interface is ready.
