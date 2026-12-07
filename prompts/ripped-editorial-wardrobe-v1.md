# Ripped Editorial Wardrobe — visual asset specification v1.0

## Purpose and art direction
The weather app is a modular digital wardrobe. Every asset is a real garment photographed for a high-end vintage fashion magazine, printed on paper, ripped out by hand and prepared for reuse in a digital collage. Style: edgy ripped editorial; tone: cultured, confident, understated, nostalgic and premium; finish: tactile analog print, 1980s–2000s editorial culture (GQ, Vogue, i-D, Dazed). Not a retail catalogue cutout, illustration, cartoon or smooth digital sticker.

## Canonical image-generation instructions
Act as a senior fashion photographer, high-end magazine art director, analog collage artist and digital product designer.
1. Treat the user's source photos as the single source of truth. Preserve type, silhouette, colors, material, patterns, existing graphics/logos, pockets, zips, buttons, stitching, collars, sleeves, cuffs, hems and actual wear. Do not invent details, redesign or recolor. Multiple photos of the same article are complementary.
2. Output exactly ONE wardrobe article per image. A matching pair of shoes, socks or gloves counts as one article. Remove people, body parts, mannequins, hangers, furniture, packaging, other garments and unrelated elements. Natural folds, authentic volume, complete garment without cropping essential features. For multi-article uploads, split into separate assets and let the user confirm each.
3. Surround the photographed article with an irregular torn magazine-paper perimeter: white exposed fibers, variable thickness, asymmetrical jagged edges, occasional small remnants of printed background, natural manual tearing. No mathematically uniform sticker outline. Tears affect the printed paper, not the garment.
4. Simulate authentic offset printing: fine halftone grain, subtle ink texture, muted highlights, restrained creases, minor scratches/folds and natural print variation. Retain material detail. Do not obscure features, invent fabric damage or apply heavy sepia.
5. Controlled natural editorial lighting, soft contrast, preserve garment color identity. Slight rotation and organic arrangement are allowed. Keep complete perimeter with approximately 5–8% transparent padding.
6. Final canvas must be genuinely transparent (alpha channel); preserve white torn paper around the garment. Remove the surrounding printer paper, studio backdrop, gradients, checkerboard and exterior shadow. Interior negative spaces should be transparent where appropriate. No labels, captions, decorative scrapbook elements, watermarks or new logos.
7. Export PNG RGBA, at least 1024 px on longest side, natural aspect ratio, one article per file. Never merge assets into a collage or contact sheet. Use style ID ripped-editorial-v1.

### Qualitative art direction targets (0–100)
Editorial character 95; garment fidelity 100; torn-paper intensity 85; analog print grain 65; paper creases 45; color aging 25; residual printed fragments 20; artificial digital gloss 0. These are art-direction targets, not measured image properties.

### Negative prompt
No models, people, mannequins, hangers, full outfits, extra clothing, background scenes, white rectangular canvases, artificial gradients, checkerboards, smooth sticker borders, vector illustrations, cartoons, plastic textures, heavy filters, excessive sepia, invented logos, redesigned garments, artificial fabric damage, promotional text or watermarks.

### Quality gate
Confirm single article, reference fidelity, complete silhouette, realistic ripped-paper perimeter, authentic print character, intact white paper border, genuine alpha, and consistent appearance in app light/dark/weather backgrounds. Reject or regenerate when mandatory criteria fail. Do not mark an opaque image as transparent.

## Product/UI rules
Use contain fitting and transparent containers; never crop off edges. Optional rotation ±3°, restrained spring animation, hover lift and 3–5% scale where appropriate; respect prefers-reduced-motion. Preserve white paper edge in dark mode. Apply any drop shadow dynamically in CSS. Assets may overlap naturally without obscuring important items; ensure readable labels, accessibility and keyboard/touch controls. Make original-photo import and finished-asset import distinct; show validation, progress, preview, confirm, retry and remove states. Keep an emoji fallback for an unavailable category or failed asset.

## Taxonomy (maximum 10 categories)
outerwear (coats/jackets); knitwear (jumpers/cardigans); shirts (Oxford/flannel); t-shirts (tees/polos); trousers (jeans/chinos); shorts; footwear (boots/sneakers/loafers); headwear (caps/hats/beanies); scarves; gloves-accessories (gloves, belts, bags, umbrellas, sunglasses). Category is not enough to determine warmth or suitability: preserve subtype and weather function; ask user to confirm uncertain metadata.

## Asset data contract
```json
{"id":"outerwear_001","name":"Vintage leather bomber jacket","category":"outerwear","subcategory":"bomber","color":"dark brown","material":"leather","warmth_level":4,"layer":"outer","seasons":["autumn","winter"],"visual_style":"ripped-editorial-v1","image":"outerwear_001.png","transparent_background":true}
```
Example only: warmth, weather resistance and material are not inferable solely from generated appearance. Store source/processed asset separately, version the prompt, track source IDs and processing status, and allow editing or deletion. Keep personal wardrobe photos local/private unless the user expressly approves a remote processing provider. Never embed API credentials in a browser bundle.

## App integration and implementation stages
Existing app uses React/Vite, Open-Meteo and emoji-based recommendation strings. Keep weather calculation separate from asset selection. An initial local wardrobe layer can render matching imported, approved PNGs and retain emoji fallback. Exact weather/function matching must be developed beyond category mapping: boots versus sneakers, light versus heavy coat, waterproof versus dry-weather articles, etc. Existing weather logic remains authoritative; never imply an imported item is weather-safe from its appearance.
Next: build an explicit server-side image-provider adapter (not a browser API key), upload after consent, classify/split source, supply this prompt plus source and approved style reference, request alpha PNG, validate file signature/dimensions/alpha, show review, and persist the approved output. Raw images must never silently become final assets. If service is unavailable, support manual generation/import. Use IndexedDB or private object storage, not large base64 localStorage values. Add cache/size bounds, no EXIF retention, and deletion. Keep a versioned reference manifest. Before deployment, run npm run check and npm run build; test transparent PNG, opaque PNG rejection, invalid/oversized input, unsupported category, multiple uploads, replacement/delete, reload/offline, dark mode and both Now and forecast views.

## Visual references and outfit composition
The [curated reference library](../public/wardrobe/references/README.md) separates original magazine inspiration, five full-figure model composition references, and individual garment treatment examples. Model images guide the approximate human-shaped final arrangement only, never individual asset generation or virtual try-on. The single transparent scarf is the primary production-style reference; the jacket/tee and jeans references illustrate paper and print treatment, not compliant output formats.

The app should compose approved transparent articles into a model-free editorial paper-doll figure: headwear above, scarf at neck, layered shirt/knitwear and jacket at torso, bottoms below, shoes beneath, gloves near cuffs and other accessories to the side. Preserve garment proportions, slight rotation, organic overlap and visible paper edges, use explicit anchors and layer order, and leave the implied face/body empty. Do not arrange the final outfit as equal-size horizontal tiles or flatten the assets into a single generated image. The detailed composition rules in the reference library are normative for future UI development.

## Non-negotiable raster fidelity
Use actual photographic garment cutouts for all production outfit compositions. Original reference files must remain original raster WebP files; approved generated assets must be high-resolution alpha PNGs, with optional high-quality alpha-preserving WebP derivatives. Never substitute SVG paths, SVG-wrapped thumbnails, vector garments, low-resolution contact sheets or stylized drawings for real clothing imagery. Compose independent `<img>` elements with responsive positioning, natural proportions and layering. Preserve master files at source resolution and use crisp 2x/3x derivatives where supported. The original paper fibers, print grain, color and transparency must remain visible.
