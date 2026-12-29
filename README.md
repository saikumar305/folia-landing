# Folia landing page

React, GSAP ScrollTrigger and Three.js. Use Node 22.12 or newer. Run `npm ci`, `npm run dev`, then `npm run build` and `npm run preview` to check production. GitHub Pages serves the root of the gh-pages branch. Publish the contents of dist including .nojekyll. Keep builds out of main.

## Content

The 19 panoramas in public/designs were rendered at 640 × 800 per slide using Folia Studio commit f827f0f. Each numeric ID is the zero-based index in that version's templates array. With Studio fonts loaded, call compose(blank(), template, imageKeys, new Set()) and pass the resulting project, an image map and a canvas spanning all slides to the editor render function. Export as WebP. Keep slide counts in Gallery.jsx in sync when changing renders.

src/folia contains Studio's canvas lettering implementation, font helpers and grapheme segmentation from the same revision. The demo uses these locally. Fonts are bundled through Fontsource. Studio links open the editor without sending captions or selecting a layout.

## Verification

Check the hero links, panorama assembly, manual design selection, phone slide view, keyboard controls, scroll-driven lettering changes and all seven manual effects. Reduced motion disables scroll choreography and 3D rendering.

## Photography by template ID

- 46 — Folia sample media
- 32 — Folia sample media
- 10 — Folia sample media
- 18 — Folia sample media
- 48 — Folia sample media
- 38 — https://images.unsplash.com/photo-1500530855697-b586d89ba3ee, https://images.unsplash.com/photo-1504280390367-361c6d9f38f4, https://images.unsplash.com/photo-1464822759023-fed622ff2c3b, https://images.unsplash.com/photo-1500534623283-312aade485b7
- 43 — https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1, https://images.unsplash.com/photo-1470770841072-f978cf4d019e, https://images.unsplash.com/photo-1464822759023-fed622ff2c3b, https://images.unsplash.com/photo-1473448912268-2022ce9509d8
- 29 — https://images.unsplash.com/photo-1495474472287-4d71bcdd2085, https://images.unsplash.com/photo-1442512595331-e89e73853f31, https://images.unsplash.com/photo-1509042239860-f550ce710b93
- 49 — https://images.unsplash.com/photo-1563729784474-d77dbb933a9e, https://images.unsplash.com/photo-1563805042-7684c019e1cb, https://images.unsplash.com/photo-1499636136210-6f4ee915583e, https://images.unsplash.com/photo-1563729784474-d77dbb933a9e
- 47 — https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3, https://images.unsplash.com/photo-1501386761578-eac5c94b800a, https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3, https://images.unsplash.com/photo-1501386761578-eac5c94b800a
- 45 — https://images.unsplash.com/photo-1529139574466-a303027c1d8b, https://images.unsplash.com/photo-1539109136881-3be0616acf4b, https://images.unsplash.com/photo-1517841905240-472988babdf9
- 20 — https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e, https://images.unsplash.com/photo-1524504388940-b1c1722653e1, https://images.unsplash.com/photo-1517841905240-472988babdf9
- 21 — https://images.unsplash.com/photo-1501386761578-eac5c94b800a, https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3, https://images.unsplash.com/photo-1501386761578-eac5c94b800a
- 12 — https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1, https://images.unsplash.com/photo-1504280390367-361c6d9f38f4, https://images.unsplash.com/photo-1470770841072-f978cf4d019e, https://images.unsplash.com/photo-1473448912268-2022ce9509d8, https://images.unsplash.com/photo-1464822759023-fed622ff2c3b, https://images.unsplash.com/photo-1500534623283-312aade485b7
- 2 — https://images.unsplash.com/photo-1473448912268-2022ce9509d8, https://images.unsplash.com/photo-1470770841072-f978cf4d019e, https://images.unsplash.com/photo-1470252649378-9c29740c9fa8
- 36 — https://images.unsplash.com/photo-1517841905240-472988babdf9, https://images.unsplash.com/photo-1529139574466-a303027c1d8b, https://images.unsplash.com/photo-1483985988355-763728e1935b
- 24 — https://images.unsplash.com/photo-1470770841072-f978cf4d019e, https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1, https://images.unsplash.com/photo-1464822759023-fed622ff2c3b
- 19 — https://images.unsplash.com/photo-1517841905240-472988babdf9, https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e, https://images.unsplash.com/photo-1539109136881-3be0616acf4b, https://images.unsplash.com/photo-1529139574466-a303027c1d8b, https://images.unsplash.com/photo-1524504388940-b1c1722653e1, https://images.unsplash.com/photo-1483985988355-763728e1935b
- 3 — https://images.unsplash.com/photo-1563805042-7684c019e1cb, https://images.unsplash.com/photo-1499636136210-6f4ee915583e, https://images.unsplash.com/photo-1563729784474-d77dbb933a9e
