# Ripped Editorial Wardrobe — curated reference library

These references have three distinct purposes. Do not mix them or treat a reference image as a personal wardrobe item.

## A. Original magazine and scrapbook inspiration (4 images)

1. Overlapping vintage magazine fashion photographs.
2. Spiral notebook with individual cutouts and printed fashion imagery.
3. High-contrast editorial collage with torn white contours and bold color.
4. Kraft-paper notebook with cut-out garments and outfit arrangements.

Use these to study physical paper, rough edges, editorial rhythm, asymmetry and analog print. Do not reproduce the original models or garment designs.

## B. Model photos — outfit composition references (5 images)

1. Black tailored blazer, turtleneck, scarf and trousers.
2. Sculptural black layered tailoring and boots.
3. Distressed black knitwear, light scarf, trousers and bag.
4. Red scarf, black coat, ivory shirt and burgundy bag.
5. Cobalt knitwear, black leather layers and boots.

**These are composition-only references.** Their role is to show the approximate full-figure shape the app should achieve by arranging independent garment cutouts. The generated wardrobe assets must never include a person, face, mannequin, body parts or a complete outfit. Do not copy model bodies, poses or appearances; use only placement, layering, scale relationships and editorial composition.

## C. Individual garment treatment references (4 images)

1. Waxed jacket and ringer T-shirt: paper texture, edge and print reference only.
2. Leather jacket and ringer T-shirt: print texture and paper fragments only.
3. Plaid scarf: primary target for a single garment with transparent surroundings and retained white torn-paper border.
4. Jeans: primary silhouette and printed texture reference; opaque external paper must be removed for production.

The jacket/T-shirt pairs are reference sheets, not compliant finished assets. Duplicate upload excluded. All images are reference material only; none are automatically selected by the weather engine.

## D. Production composition rules

Build a model-free, human-shaped editorial paper-doll collage from independently reusable transparent PNGs. The outfit should read as one assembled figure, not a row of tiles, with no person or mannequin beneath it.

- Headwear (when recommended) at the top; leave the head area empty if absent. Never generate a head or face.
- Scarves around the implied neck; place them in front of the upper garment.
- Shirt or knitwear at the torso; coat/jacket layered above it with a visible portion of inner clothing, or offset open-style pieces.
- Trousers/shorts below the torso with slight overlap at the waist.
- Footwear below the hems. Gloves can sit near implied cuffs; bags and umbrellas sit to the side without crowding the silhouette.
- Scale by natural garment proportions and category-specific anchors, never by stretching a bitmap. This is a stylized outfit composition, not a body-fit simulation.
- Keep all key features recognizable. Prefer restrained rotations (roughly ±3 degrees), subtle offsets and 5–15% overlap where helpful; avoid identical tile sizes, harsh borders or a perfectly rigid grid.
- Respect transparency and paper contours, allow independent transforms and z-index. Keep empty slots empty and omit unneeded articles. Missing assets may use labeled fallback icons; do not generate fake personal items.
- Use the same composition contract in Now, daily forecasts, and any compact widget. Compact views can simplify layout while maintaining the garment hierarchy.
- Suggested layer order: bottoms and base layer, knitwear, outerwear, scarf/headwear, footwear and accessories with explicit overrides. Expose a text equivalent for assistive technology and respect reduced motion.

This describes the target composition, not a completed virtual try-on feature. See the [canonical style specification](../../../prompts/ripped-editorial-wardrobe-v1.md).

## Reference storage and raster quality requirements

The canonical reference library consists of the 13 original raster image files under `inspiration/`, `composition/` and `garment/`. Preserve the exact supplied WebP files, original pixel dimensions and alpha channels; do not convert to SVG, wrap rasters inside SVG, recreate them as vector drawings or replace with low-resolution contact sheets. The full-resolution files are currently in the separate repository-ready archive, pending binary upload to GitHub. Do not treat placeholders or thumbnail strips as canonical references.

Production outfit rendering uses the actual approved garment PNGs (or alpha-preserving high-quality WebP derivatives), never SVG drawings or emoji when an appropriate garment image is available. Preserve source-resolution masters; responsive derivatives should be sized to the actual display at device pixel ratio (2x/3x where appropriate) and retain all paper fibers, print grain, original color and alpha. Keep the source image unmodified by layout transforms, use contain fitting, no stretching or background fill. The human-shaped composition must be built from positioned raster image elements with individual transforms and layer order. Do not flatten the outfit into a low-resolution screenshot.

The original magazine screenshots are art-direction inspiration; source rights have not been independently verified. Do not bundle them as end-user production wardrobe assets.
