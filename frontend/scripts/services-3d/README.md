# Homepage Services graphics (3D)

Source for the seven red 3D graphics on the homepage Services cards
(`public/assets/services-3d/<service>.webp`). This folder is a design tool only. The website
does not load anything from here, and the site itself still needs no npm install.

| File | Purpose |
| --- | --- |
| `scenes.js` | The 3D models (three.js), lighting, colours and camera. One function per service. |
| `render.html` | Page that runs `scenes.js` in the browser. |
| `render.cjs` | Opens `render.html` in headless Chromium and saves `out/<service>.png` (transparent, 1600 x 1200). |
| `export.py` | Crops, centres and resizes each PNG to 800 x 600 and saves WebP into `public/assets/services-3d/`. |

## Re-render

```bash
cd frontend/scripts/services-3d
npm install
npx playwright install chromium   # only if Playwright has no browser yet
                                  # (or set CHROMIUM_PATH=/path/to/chrome to use one you have)
node render.cjs                   # all seven, or e.g. node render.cjs cfo-advisory
python3 export.py                 # needs Pillow (pip install pillow)
```

`out/` and `node_modules/` are not committed. Rendering is deterministic: the same `scenes.js`
gives the same pixels, so re-running without changes reproduces the committed graphics.

## Design rules (from the approved brief)

- Colours: primary `#D71920`, highlight `#FF777B`, shadow `#A80D16`. Colour runs from deep red at
  the bottom to soft pink on the top faces (vertex colours in `scenes.js`).
- Matte finish, the same isometric-style camera for every scene (45° azimuth, 30° elevation),
  the same light direction and soft contact shadows. No text inside graphics, no animation.
- Scene keys match the service anchors used across the site: `market-entry`, `investment-advisory`,
  `gateway-to-asean`, `gateway-to-india`, `compliance`, `cfo-advisory`, `management-consulting`.

| Service | Graphic |
| --- | --- |
| Market Entry & Business Expansion | Ascending blocks on a base |
| Cross-Border Investment Advisory | Three interlocked rings |
| Gateway to ASEAN | Circular modules joined into a network |
| Gateway to India | Arched gateway built from layered blocks |
| Compliance & Regulatory Services | Six precisely aligned stacked layers |
| CFO & Financial Advisory Services | Stacked coins of varying heights |
| Business & Management Consulting | Modular cube assembly with one cube being placed |

The client's card and coin reference images were not available when these were made, so the
coin graphic follows the written brief only.
