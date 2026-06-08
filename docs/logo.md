# MyNote Logo

`public/brand/mynote-logo.svg` is the primary MyNote logo asset.

## Design

- Symbol: note page, folded corner, and an M-shaped writing mark.
- Palette: uses the app accent blue with a green endpoint to avoid a single-color mark.
- Format: standalone SVG with a `512 x 512` viewBox, suitable for sidebar usage, favicon source, application icon source, and documentation.

## Reuse

- Reference the SVG through Vite base-aware paths: `%BASE_URL%brand/mynote-logo.svg` in HTML or ``${import.meta.env.BASE_URL}brand/mynote-logo.svg`` in renderer code.
- Keep the square `512 x 512` viewBox when exporting raster icons.
- Keep this SVG self-contained with no remote images, fonts, or external stylesheets.
- Prefer a minimum rendered size of `24 x 24` for interface usage.

## Validation

- XML validity can be checked with `node` or an SVG-aware editor.
- `tests/brand-assets.test.ts` validates accessible metadata, the stable viewBox, no external image references, and no hard-coded root-absolute Logo path.
- Visual QA should verify readability on light and dark backgrounds.

## Risks

- Electron Builder on Windows usually requires `.ico` for installer/window icons, so this SVG is the source asset rather than a complete packaging icon by itself.
- In Electron packaged builds, root-absolute paths like `/brand/mynote-logo.svg` point to the filesystem root and will not load from `dist/brand`; keep paths base-aware.
- Some old renderers have partial SVG filter support; if a target looks flat, export a PNG from the SVG for that target.
