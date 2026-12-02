# TCC brand tools

Instagram poster editors for The Corner Clapham. Each page runs entirely in the browser and exports a 1080 × 1350 PNG.

- `index.html`: menu page linking to both editors
- `corner-poster-editor.html`: What's On poster (script title, photo frame, side notes, address, THE CORNER, CLAPHAM, film look, grain, blurred border)
- `show-card-editor.html`: Show Card (letterpress show-card layout: presented-by line, headline, square duotone photo, date with stacked time, venue)
- `headliner-editor.html`: Headliner (big headline, wide photo, boxed date row, close crop, pint/cocktail icons, footer band)
- `club-night-editor.html`: Club Night (stacked headline, repeating day with icons, photo, date with icons, name, footer)
- Headliner's close crop finds a face with pico.js (`assets/vendor/pico.js`, `assets/vendor/facefinder`, MIT; see `pico-NOTICE.txt`)
- `photo-studio.html`: Photo Studio (one effect applied to a batch of photos, downloaded as a zip at 1080 px wide; JSZip vendored in `assets/vendor/`)
- `dense-type-editor.html`: Dense Type (full-width header lines, repeated word in columns, framed photo, gradients, black / blue map)
- `logo-shuffle/`: the logo with one of 35 alternate Clapham scripts, picked at random, in two styles: Script (filled) and Line (stroked path) (see below)

## Logo shuffle

- `logo-shuffle/index.html`: shuffle tool. Script / Line switch, background colours (including white), Paper (texture over the page; not included in Copy SVG), Space or Enter re-rolls, arrow keys step through, `#v12` links to script variant 12 and `#l12` to line variant 12, Copy SVG copies the current lockup. Loads `clapham.json` and `clapham-line.json`, so serve the folder rather than opening the file directly.
- `logo-shuffle/logos/TCC_logo_01.svg` to `_35.svg`: standalone script lockups, 18 to 21 KB each. `TCC_logo_line_01.svg` to `_35.svg`: line lockups, about 10 KB each.
- `logo-shuffle/embed-snippet.html`: paste-in `<img>` + script for a website. Set `data-base` to wherever `logos/` is hosted. `data-style="line"` switches to the line lockups. `data-trigger` takes `load` (default), `hover`, `click` and `view`, space-separated; `tccShuffle()` re-rolls from your own code.
- `logo-shuffle/source/`: the artwork. `main.svg` is THE CORNER with the original Clapham (used for position only, not in the shuffle); `alternates/clapham_NN.svg` are the 35 exports. `line/main.svg` is the line lockup with its original path (position only); `line/alternates/line_NN.svg` are the 35 stroked paths (exported as Asset 3 to 37, renumbered 01 to 35). Line paths are used at their exported size, so the 5px stroke matches, left-aligned and top-aligned to the original path.

After changing anything in `logo-shuffle/source/`, rebuild with `python3 logo-shuffle/build.py` (needs `pip install svgpathtools`; uses `npx svgo` when Node is available). The build merges runs of sub-0.25-unit path segments in the shadow shapes, which cuts file size by about two thirds with no visible change, then scales each alternate to the original's width, left-aligned and vertically centred on it.

Open `index.html` locally, or serve the folder from any static host. The three root pages are self-contained (fonts and images inlined), so they only need to sit in the same folder.

## Editing

Source lives in `src/`; fonts, images and the Lightroom preset live in `assets/`. After changing anything in `src/` or `assets/`, rebuild the root pages:

```
python3 build.py
```

`src/photo.js` (film look, exposure, black & white, gradient map, grain) is inlined into the Dense Type and Show Card editors at build time. The What's On editor carries its own copy inline.

`src/scanner.js` (photocopy scanner textures, `assets/images/scans/scan-1..5.jpg`, with a New scan button that picks a random scan and flip) is inlined into all three poster editors; Logo shuffle loads the same scans from `assets/`. Scanner and paper are exclusive everywhere.

`src/colours.js` holds the TCC palette (backgrounds #E9E4DA #EB5E2D #F999A3 #646FFC, inks #070B1D #0D0D0D #2F0409) and the colour presets: every solid or gradient background and ink pairing at 4.5:1 contrast or better. It is inlined into the poster editors; Logo shuffle has its own copy for backgrounds only.

Presets: `src/presets.json` holds saved designs per editor (text, colours, photo filter, photo). Each editor has a Presets menu, and `editor.html#preset-name` opens one directly (the menu page links them). Preset photos live in `assets/images/presets/` and load from the site or repo folder.

## Fonts

- **Alternate Gothic ATF** and the menu page's Calgary Script load from the Adobe Fonts kit (`use.typekit.net/jnz7net.css`). Add every domain the pages are served from (for example the GitHub Pages domain) to the kit's web project in Adobe Fonts, or the canvas falls back to a system font.
- **Calgary Script** is also embedded in the What's On editor, in two versions (with and without contextual alternates), because canvas can't switch OpenType features and the "Swash endings" control depends on it. Check the licence covers embedding.

## Crawlers

Every page carries `noindex, nofollow, noarchive, nosnippet, noimageindex, noai, noimageai` robots meta tags, and `robots.txt` disallows all crawlers, with named AI crawlers listed explicitly. These are requests that well-behaved bots honour, not access control, and `robots.txt` only counts at the root of a domain.

## Paper texture

`assets/images/paper.webp` is the Design Syndrome papercut texture (transparent PNG, resized to 1240 x 1712). It is drawn over the design at normal blend and loaded only when Paper is switched on. Both poster editors have a Paper section (on/off and New texture; strength 30% and displacement 10%, about 0.4px, which nudges the design pixel by pixel following the texture's grain. The strength and displacement sliders are in the page but hidden for now, and those values are fixed in code, which picks a different crop and flip of the image); it is baked into the downloaded PNG and the choice is saved, so the export matches the preview. `src/paper.js` holds the shared code; `build.py` inlines it into the editors. The logo shuffle has Paper / New paper buttons (texture at 30%; Strength / Displacement sliders are in the page but hidden for now), and applies the same displacement through an SVG filter (`feDisplacementMap`, scale 0.5); the texture is not included in Copy SVG.
