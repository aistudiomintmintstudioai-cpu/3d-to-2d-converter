# 3D to 2D Converter

Turn 3D models (GLB, GLTF, OBJ, STL) into clean 2D drawings, line art and sprite sheets, right in the browser.

## Features

- **3D viewer**: color or mono, solid or outline, drop shadow, perspective or isometric, auto-rotate, pan mode and a clickable view cube.
- **Drawings** in two styles:
  - *Architectural*: hairlines, flat gray (or product-color) tones and an offset shadow, fully vector.
  - *Black line*: bold black outlines with overall dimensions in mm.
- **Views**: front, side, plan, isometric, or all seven projections at once, with an optional 170 cm human figure for scale.
- **Hidden-line removal** with smooth, simplified vector paths.
- **Line art** from any camera angle.
- **Sprite sheets** (toon, shaded, line, silhouette, pixel) in 4–32 directions with a JSON frame map for game engines.
- **Model library** sorted by product category (stored in the browser when run outside Claude).
- Export SVG, PNG or copy the SVG to the clipboard.

## Run it

It is a single file. Open `index.html` in a modern browser, or serve the folder with any static server.
three.js 0.147 is loaded from the jsDelivr CDN, so an internet connection is needed.
