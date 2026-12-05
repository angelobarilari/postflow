# Media template feasibility experiment

Local, deterministic text-to-art composition using Node.js and Sharp. No GPU, external image API, database, website or paid call. This validates the local path for the first content release; hosting the renderer in the cloud is a later gate.

## Run from the repository root

```powershell
npm ci
npm run art
npm run art -- --input fixtures/spendwise-pt-br.json
npm run test --workspace=@postflow/backend
```

Input paths are relative to this spike (or absolute). Input JSON is validated by packages/contracts/src/art.ts. The CLI exports a PNG, JPEG and JSON manifest under ignored .postflow/art, with template version, source copy, dimensions, runtime/library versions, bytes, SHA-256 and render duration. Repeated runs create distinct filenames; the image bytes are stable on the same runtime/font.

## Ownership after Phase 3 promotion

The renderer is now implemented once in backend/src/features/art, the raster adapter in backend/src/infrastructure/raster and the original three art tests in backend/tests/features/art. Sharp 0.35.6 is a backend dependency. This legacy CLI/export wrapper imports @postflow/backend/art and keeps old fixture exports working; it is not the production complete-post workflow. Use [posts commands](../../docs/COMPLETE_POSTS.md) for revision-bound caption/art/approval/export. No renderer copy remains in this spike.

Text is rasterized from exact supplied copy, not drawn by an image-generation model. Oversized copy fails explicitly rather than being truncated or silently shrunk. Background geometry is static SVG with no user content or external resources.

## Observed on 2026-12-03

Node 22.23.5, Sharp 0.35.6, Windows x64 with host-installed Arial. EN and pt-BR produced 1080×1350 PNG/JPEG; visually inspected for reading, accents, spacing and clipping. Example EN render: 597 ms, PNG 90,642 bytes, JPEG 126,211 bytes. pt-BR: 442 ms, PNG 91,871 bytes, JPEG 132,330 bytes. These are sample runs, not a benchmark or performance guarantee.

The template is a test concept using provisional colors and a text wordmark. It includes a visible disclaimer. No official logo or confirmed Spendwise identity is claimed, and no content has been published.

## Runtime decision and limits

Use Node locally for composition now. Do not add Sharp to the Workers bundle or assume native Node-API modules work there; the Hono/Workers experiment is separate. Future cloud composition can use a compatible Node host or a separately validated portable renderer. That choice must precede cloud automation, not local draft creation.

Arial comes from the host OS and is not copied or redistributed by the repository. Another host needs an installed, licensed font and a new layout review; font substitution can change wrapping and bytes. Restricted sandbox runs emitted Fontconfig cache-write warnings, but decoding/tests and image inspection passed. Resolve writable font caching in the chosen production host; no global font settings were changed.

The complete-post workflow now accepts explicit caption/art JSON; automated generation/adaptation, official channel validation, generative backgrounds, image editor and official brand identity remain future gates. Sources: [Sharp installation/runtime/fonts](https://sharp.pixelplumbing.com/install/) and [text rendering API](https://sharp.pixelplumbing.com/api-constructor/).
