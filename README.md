# 3D to 2D Converter

Turn 3D models (GLB, GLTF, OBJ, STL, FBX, DAE, 3DM, 3MF, 3DS, PLY, USDZ) into clean 2D drawings, line art and sprite sheets, right in the browser.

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

Serve the folder with any static server. All libraries are in `vendor/`, so the page loads no script from another host. Without the API, the library is kept in the browser.

## Online library and security (Vercel)

- **Sign-in**: one admin password (`ADMIN_KEY`). A session lasts 48 hours in an HttpOnly cookie signed with `SESSION_SECRET`; changing either value signs everyone out.
- **Saving**: only files that exist in this site's own store, under the model's own folder, with a supported type and matching content.
- **Trash**: deleted models can be restored for 30 days, then the daily job removes them.
- **Activity log**: sign-ins, saves, edits, deletes and restores, with time and IP address.
- **Backup**: `/api/cron` runs daily at 19:00 UTC (02:00 in Vietnam) and copies new files and a snapshot of the list to a separate private store (`BACKUP_READ_WRITE_TOKEN`). The code never deletes from that store.
- **Headers**: see `vercel.json`. To add a script from another host, copy it to `vendor/` instead.
