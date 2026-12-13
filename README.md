# Buffuse marketing SPA

A mascot-led commercial marketing site with a deep forest-green palette, lime highlights, and standard Inter typography for both headings and body text. A left-aligned hero and animated event topology create a distinct infrastructure identity. Built around pub/sub, streaming and batching, with queues and workflows explicitly marked coming soon. Includes Home, Patterns, Scale, Agents, Docs, Pricing and Access routes.

## Deliverable

`dist/index.html` contains all CSS and JavaScript inline. It requires the relative `dist/assets/` directory, but no framework, package installation or build step to serve the deliverable. It can also be opened locally as a file. Google Fonts are optional; local fallbacks remain usable offline.

For editing, source files live in `src/`. Run `npm run build` to assemble them into the final HTML. Run `npm run dev` for a loopback-only preview at http://127.0.0.1:4173. Requires Node.js 18+; there are no runtime dependencies.

## Experiences

- Slim sticky top navigation and a full-screen mobile menu with focus handling, Escape support and background inertness. Permanent warm dark mode, with no day/night toggle or sound. Footer motion control and reduced-motion support.
- A left-aligned product hero, animated protocol/event topology, and compact audience links lead to a dedicated Patterns route with five communication diagrams, per-pattern pseudocode and accurate roadmap labels. No chat composer or serif display typography is used.
- Buff’s Blockworks: an original voxel setting with a falling-block data assembly animation. Buff carries pieces, complete rows ship as illustrative Iceberg chunks, and visitors can move, rotate, drop, or reset. Automatic placement respects the motion pause control and reduced motion. The mobile canvas rearranges the world rather than cropping out Buff.
- Pixel buffalo action atlas prepared from `~/Downloads/buffuse logo/`, including code, database, charge, sleep and idea poses.
- Typewriter demos, sequential block stacking, click-to-jump mascot interactions, particles, up to five scroll achievements, and Konami-code charging.
- Interactive scale slider with node/ghost-replica map and a throughput illustration that is explicitly not a benchmark.
- Agent-role diagram and Python/TypeScript/curl placeholders without invented API paths.
- Commercial plan placeholders and an accessible FAQ.
- Validated access request form, plus an honest preview mode.

## Before launch

1. Configure `CONFIG.accessEndpoint` in `src/app.js` with the real registration service. The endpoint must accept JSON containing email, company, building, and message. Only an HTTP success response displays successful registration. With no endpoint configured, the form prepares an in-memory draft that the visitor can explicitly download; it sends no request and never claims the visitor joined a waitlist.
2. Confirm v0.1 product availability, protocol compatibility, SQL syntax, exactly-once Iceberg semantics, replicated-cluster behavior, deterministic simulation testing, and the verify command against product documentation.
3. Confirm whether queues and durable workflows remain coming soon.
4. Provide supported operating systems, installation instructions and actual API contracts. Agent snippets remain illustrative placeholders until then.
5. Replace trial terms, team prices, support scope, quotas and enterprise terms.
6. Supply benchmark throughput, p99 latency, test topology, regions and a benchmark report. Global/hyperscaler scale remains a design goal.
7. Confirm managed cloud, multi-region support, replay tooling, MCP and agent tracing roadmap status.
8. Confirm the public domain and update absolute Open Graph metadata.
9. Add the appropriate company, privacy and contact details for the registration flow.

## Asset map

Originals are preserved unchanged in `dist/assets/brand-originals/`:

| Original supplied filename | Relative asset |
| --- | --- |
| Buffuse Pixel-Art Logo-1.png | assets/brand-originals/pixel-logo.png |
| Cute Pixel Buffalo Mascot.png | assets/buff-cute.png |
| Charging Pixel Buffalo Mascot.png | assets/buff-charging.png |
| Pixel Buffalo Coding Mascot.png | assets/buff-coding.png |
| Pixel Buffalo and Database Stack.png | assets/buff-database.png |
| Buffuse Pixel Mascot Sticker Sheet.png | assets/stickers.png |

`assets/logo-dark.png` and `assets/logo-light.png` are copied byte-for-byte from `~/Downloads/buffuse logo/web/`. The dark wordmark is used directly without a light box. `assets/buffuse-mascot-atlas.png` is a previously prepared transparent derivative of the mascot artwork; the original mascot images contain baked checkerboards. The atlas has four columns and two rows. No unrelated gradient, lightning or folder logo is used.

The site contains original code-generated terrain and interface shapes, no game textures or third-party game artwork. Footer attribution clarifies the lack of affiliation. No public repository or open-source positioning appears in the marketing UI.
