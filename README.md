# Buffuse SPA

A responsive Buffuse marketing website featuring the pixel buffalo mascot artwork supplied in `Downloads/buffuse logo` and an interactive voxel landscape.

## Run locally

Requires Node.js 18 or newer. No packages need to be installed.

```sh
npm run dev
```

Open http://127.0.0.1:4173. Set `PORT` to use another port.

```sh
npm run build
```

The site is static in `dist/`. The build script checks the required deployment files.

## Mascot actions

Seven selectable states update the hero mascot and canvas world together: idle/greeting, charging, coding, database/storage, sunglasses/celebration, sleeping, and an idea/lightbulb moment. Each has a different motion treatment. Visitors can click the world for a greeting and pause all animations.

`dist/assets/brand-originals/` preserves the six original source images unchanged. `buffuse-pixel-logo.png` and `buffuse-mascot-atlas.png` are transparent derivatives prepared with ImageGen to remove the source images’ baked checkerboard backgrounds. The atlas has four columns and two rows; its final cell is an additional greeting pose. No unrelated gradient or lightning logos are used.

## Files

- `dist/index.html`: semantic page content
- `dist/style.css`: responsive layout and mascot motion
- `dist/world.js`: procedural Canvas landscape and mascot rendering
- `dist/app.js`: action controls, reduced motion, clipboard and feedback
- `scripts/serve.mjs`: dependency-free local preview server

Animation respects `prefers-reduced-motion`, pauses when offscreen or the document is hidden, and has an explicit pause control. Google Fonts are optional; local font fallbacks are provided.

The scenes are illustrative and do not call a storage backend or upload visitor files. Product copy avoids unverified API, compatibility, durability, pricing, or performance claims.
