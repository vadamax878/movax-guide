# Attribution & Image Rights Notice

## Data source

The images in `public/images/` (heroes, events, buildings, pets, items, gear icons)
were copied from the **`whiteout-survival-data`** npm package:

- Package: `whiteout-survival-data@0.12.0` (pinned in `devDependencies`)
- Repository: https://github.com/chiefpansancolt/whiteout-survival-data
- Dataset license: **MIT License** — Copyright (c) 2026 Christopher Pezza

The MIT license above covers Christopher Pezza's dataset compilation and code,
and requires this notice to be kept in copies or substantial portions:

> Permission is hereby granted, free of charge, to any person obtaining a copy
> of this software and associated documentation files (the "Software"), to deal
> in the Software without restriction, including without limitation the rights
> to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
> copies of the Software, and to permit persons to whom the Software is
> furnished to do so, subject to the following conditions:
>
> The above copyright notice and this permission notice shall be included in all
> copies or substantial portions of the Software.
>
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
> IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
> FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
> AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
> LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
> OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
> SOFTWARE.

## Important — game artwork is NOT covered by the MIT license

The MIT license cannot grant rights over artwork it does not own. The portrait,
skill, event, building, pet, and item images belong to **Whiteout Survival /
Century Games** and are used here strictly as **fan reference artwork**, in line
with the upstream project's disclaimer:

> This project is not affiliated with, endorsed by, or connected to Whiteout
> Survival or Century Games. Game images and names are used for reference
> purposes only.

Practical consequences for this site:

- Images are used for identification/reference on a fan encyclopedia, without
  implying endorsement by Century Games.
- Assets are not sold or separately monetized.
- If Century Games or another rights holder requests removal of any asset, it
  will be removed promptly (remove the file from `public/images/` and its
  entry from `public/images/manifest.json`, then regenerate the manifest).

## Local-only images

- The original SVG hero badges under `public/images/heroes/*.svg` are kept as
  local fallback artwork for heroes whose images are not in
  `whiteout-survival-data` (see `public/images/missing-images.json`).
- WebP siblings (same basename, `.webp`) were generated locally from the
  originals with `scripts/convert-webp.mjs` for larger images only; original
  PNG/JPG files are preserved untouched next to them.
