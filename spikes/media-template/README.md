# Media template feasibility experiment

Local, deterministic text-to-art composition using Node.js and Sharp. No GPU, external image API, database, website or paid call. This validates the local path for the first content release; hosting the renderer in the cloud is a later gate.

## Run from the repository root

```powershell
npm ci --ignore-scripts
npm run art
npm run art -- --input fixtures/spendwise-pt-br.json
npm run test --workspace=@postflow/media-template-spike
```

Input paths are relative to this spike (or absolute). Input JSON is validated by packages/contracts/src/art.ts. The CLI exports a PNG, JPEG and JSON manifest under ignored .postflow/art, with template version, source copy, dimensions, runtime/library versions, bytes, SHA-256 and render duration. Repeated runs create distinct filenames; the image bytes are stable on the same runtime/font.

## Ownership

- src/cli.ts: input and operation composition only.
- src/features/art/templates/editorial-card.ts: versioned geometry, palette and text boxes.
- src/features/art/render-card.ts: composition and encoding.
- src/features/art/export-card.ts: local files and metadata.
- src/infrastructure/raster/render-text.ts: native text adapter and markup escaping.
- tests/features/art: decoding/dimensions, EN/pt-BR, deterministic output, escaping and overflow rejection.

Text is rasterized from exact supplied copy, not drawn by an image-generation model. Oversized copy fails explicitly rather than being truncated or silently shrunk. Background geometry is static SVG with no user content or external resources.

## Observed on 2026-12-03

Node 22.23.5, Sharp 0.35.6, Windows x64 with host-installed Arial. EN and pt-BR produced 1080×1350 PNG/JPEG; visually inspected for reading, accents, spacing and clipping. Example EN render: 597 ms, PNG 90,642 bytes, JPEG 126,211 bytes. pt-BR: 442 ms, PNG 91,871 bytes, JPEG 132,330 bytes. These are sample runs, not a benchmark or performance guarantee.

The template is a test concept using provisional colors and a text wordmark. It includes a visible disclaimer. No official logo or confirmed Spendwise identity is claimed, and no content has been published.

## Runtime decision and limits

Use Node locally for composition now. Do not add Sharp to the Workers bundle or assume native Node-API modules work there; the Hono/Workers experiment is separate. Future cloud composition can use a compatible Node host or a separately validated portable renderer. That choice must precede cloud automation, not local draft creation.

Arial comes from the host OS and is not copied or redistributed by the repository. Another host needs an installed, licensed font and a new layout review; font substitution can change wrapping and bytes. Restricted sandbox runs emitted Fontconfig cache-write warnings, but decoding/tests and image inspection passed. Resolve writable font caching in the chosen production host; no global font settings were changed.

No official Instagram-format validation, generative backgrounds, automated caption-to-art adaptation, image editor or real brand approval is included. Those belong to subsequent phases. Sources: [Sharp installation/runtime/fonts](https://sharp.pixelplumbing.com/install/) and [text rendering API](https://sharp.pixelplumbing.com/api-constructor/).
