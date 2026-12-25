# Meridian scene notes

The landing page at / uses native scroll. The hero keeps Mohit’s original portrait, the curved transition to About, and slow sky details. No foreground cloud sweep.

Selected Work uses one pinned viewport with two sandstone passages. Keep the terrace ribbon, clockwise floral carving (jaali.svg), soft glints and embers. Enter at sunset over Hawa Mahal. The six projects shuffle in three pairs from opposite edges. Pause at each pair for reading and open details in a dialog. The second ring starts as a point of light and expands to a bright kite-filled sky above the Pink City. Preserve reverse travel, keyboard access and a readable unpinned version for reduced motion.

The exit ring clips the actual Skills scene. Release the clip once it covers the viewport. Keep the pale turquoise sky, peach skyline and foreground chhatris at full brightness throughout the heading and skill reveal. Paper kites move independently. The six groups cover languages, front end, back end, databases, cloud and tools, and AI assistants. AWS and Firebase stay out of the public list. Only start fading the base of the rooftops to night when Experience enters the viewport.

Experience traces a white path across Jaipur’s ramparts, with glowing white checkpoints. Exclude Sri Balaji College and Learn & Build from this presentation. Drift the Milky Way, two star fields and moon independently. Fade the fort into rose mist before Jal Mahal appears. Start wide over Man Sagar Lake. Move toward Jal Mahal, keeping the reflection attached to the palace and the hills moving more slowly than the foreground water. Settle the camera just before Say hello finishes appearing. Keep coffee support visible below.

## Art prompts

Generated with the built-in imagegen tool, converted to WebP for the landing page. The cloud bank retains its alpha channel.

### public/meridian/afterglow.webp

Photorealistic cinematic environmental matte painting for a full bleed panorama. Widescreen 16:9 vista of Jaipur Aravalli hills in Rajasthan at sunset from high above, looking west. The top 60 percent is luminous sky with fine feathery cirrus streaks, transitioning from dusty muted mauve and periwinkle above to rich apricot gold and ember orange on the horizon. Sun hidden behind the distant mountains exactly at the center. Successive layers of soft, hazy atmospheric purple blue mountain silhouettes recede in the misty light, disappearing into glowing pale orange haze at the horizon. The nearest dark blue rocky ridges rise from lower left and lower right corners, valley at center. Distant majestic real travel photograph shot on a long lens. Elegant restrained colors, subtle grain, beautiful texture. No frame, no ring, no architecture, no trees in foreground, no people or text, no graphics, no visible solar disc.

### public/meridian/clouds.webp

A transparent VFX asset for cinematic compositing. Wide horizontal 2.5:1 panoramic isolated bank of billowing sunlit cream and pale peach white morning cumulus clouds viewed from above like a sea of clouds, resting across the ENTIRE bottom edge left to right, cut by lower and side edges, rising slightly higher on left than right with a beautiful complex wispy uneven top edge. Fill the full lower half edge to edge with opaque densely packed voluminous cottony clouds, soft cool periwinkle shadows below, warm backlight catching their edges. Sky above the cloud tops must be transparent alpha so I can overlay them in front of a portrait. High end photorealistic travel photography, bright, airy. No sun, no landscape, no sky, no other elements, no text.

### public/meridian/sidereal.webp

Full square frame, extremely detailed realistic astrophotograph of the Milky Way across a very dark navy almost black night sky, stars edge to edge. Milky Way stretches diagonally from lower left to upper right across the picture. Fine dust trails, variations of subtle muted grey-blue, hints of soft warm apricot around the galactic core. Many small pinpricks of starlight, natural star clusters and dark dust lanes. Cinematic long exposure with sharp stars. No earth, no planets, no horizon or landscape, no moon, no prominent sun, no clouds, no lens effects, no graphics, no text. A texture of the real night sky to use for a rotating star field.


### public/meridian/ramparts.webp

Photorealistic fine art nocturnal Jaipur travel panorama in 16:9 horizontal format. From a high viewpoint on the hill, see the legendary long crenellated Amer Fort outer ramparts and domed Indian watchtowers climbing in an undulating path from the bottom left edge diagonally up to a beautifully detailed Rajput fort at the far right edge. The palace is modest in scale, glowing soft ivory sandstone lit with restrained rose copper lanterns and pearly white moonlight. A distant haze of tiny pale twinkling Jaipur city lights deep in the valley at lower left. All land and architecture stays entirely below the bottom 38% of the frame. The upper 62% is pure clean midnight blue dark indigo night sky with a few faint stars becoming dusty mauve on the horizon. No moon, no clouds, no yellow sky, no galaxy; I will composite these separately. Desaturated filmic blue and violet shadows, exquisite fine detail rocky texture, believable night exposure, majestic, quiet. No text, borders, graphics or people.

## Jaipur layers

The built-in imagegen tool created the reference scenes and the individual layers below. The Jal Mahal scene uses its reference sky plus the hills, lake and transparent palace. The palace pivots at its waterline, with a masked reflection beneath it. Mist, birds, a rising sun and ripples animate independently. The Hawa Mahal scene uses the matching rooftops and facade. Its reference is also the reduced motion backdrop.

### public/meridian/jal-mahal.webp

Original cinematic landscape photograph for a website, wide horizontal 16:9. The real Jal Mahal water palace of Jaipur, India in soft early morning light on Man Sagar lake, seen obliquely across the water from near the shore. Quiet sophisticated travel photography on 70mm lens. Composition is crucial. A single small, beautiful entire ochre Rajput palace with a tree-filled roof and domed chhatris in the middle distance, centered horizontally and occupying about the middle 32 percent of the width. Waterline exactly 62 percent down the picture. Above it a low backdrop of hazy layered Aravalli hills. The top 43 percent is airy negative space of a luminous pale powder blue to blush sky, a few long exquisite wisps of peach cloud catching first light, no visible sun. Warm pink dawn light from the left on the architecture. Bottom 38 percent is water with reflected architecture and softly rippled darkening indigo reflections across the entire bottom edge. Atmospheric naturalism, finely detailed masonry and muted light. No people, no boats, no birds, no typography, no letters, no watermark, no graphic elements, no border.

### public/meridian/palace.webp

Extract the Jal Mahal in this photograph as a true transparent PNG cutout layer for a parallax scene. Keep the exact palace building, all four chhatris, architecture, all rooftop tree silhouettes, warm sunlit colors, proportions, camera angle, tiny details. Isolate it from the waterline up to the tops of the trees. No water, no reflections, no mountains, no horizon, no sky or scenery, no ground plane, no shadow beneath, fully transparent all around the palace and in the gaps. Straight horizontal base. The whole palace without cropping, square-on view as in the reference. Fit tightly with a small transparent margin on each side. Generate a wide landscape aspect ratio.

### public/meridian/hills.webp

Create a wide horizontal panoramic transparent PNG landscape cutout of the distant hills from this reference. ONLY the hazy mauve and lavender Aravalli hills in Jaipur and the tree-lined dark green shore below them. Shallow rolling undulating hills with the same soft detail and atmospheric haze lit by morning blush pink light as in the photo. Fill the whole width to left and right edges with unbroken landscape and trees and a ruler straight horizontal baseline. Fill in all land obstructed by the palace. Maintain the same perspective seen across the lake. Everything above the mountains is completely transparent. No palace or buildings, no water, no sky. Wide landscape ratio approx 3:1. This is a realistic parallax layer.

### public/meridian/lake.webp

Create a separate lake water plate to match the reference photograph of Man Sagar Lake in Jaipur at dawn. ONLY the water. Fill the entire very wide landscape frame edge to edge with realistic calm reflective water, fine horizontal ripples in distant water at the very top to larger gentle ripples at the bottom. Muted blush pink and peach sunlight reflected along the left and upper part of the water, pale mauve and periwinkle on the right, dark rich indigo blue at the bottom. No palace or its reflection, no hills, no horizon line, no boats, no land, no trees or sky. This image is just the lake surface viewed from the shore as in the photo. Seamless horizontal 3:1 panoramic composition, photorealistic.

### public/meridian/pink-city.webp

Cinematic widescreen 16:9 architectural travel photograph. A rooftop looking over the Pink City of Jaipur just at sunset. The ornate, unmistakable pink sandstone honeycomb facade of Hawa Mahal at the center with delicate domed jharokha windows, warm lamps at blue hour, hazy low rooftops of old Jaipur receding on both sides of the facade toward the Aravalli hills. Frame it as an establishing shot. The crown of Hawa Mahal rises to the exact center of the composition and its lower part is cropped by the bottom edge. The heritage facade fills the central half of the width. Depth, texture and warm reflected terracotta and rose glow, detailed filigree in sunlight, tiny shop lights switch on. Beautiful natural apricot pink stratus streaks and rich lavender blue sky with a luminous peach horizon in the upper half of frame. Dreamlike atmospheric depth, Indian city at dusk, analogue film quality. No visible solar disc, no text, no borders, no type, no legible signs, no people in foreground, no graphic elements.

### public/meridian/rooftops.webp

This is the background plate of a layered photograph of Jaipur. Remove the entire central Hawa Mahal foreground palace from this reference, leaving ONLY the vast expanse of terracotta roofs with lit windows, distant city lights, hills at the horizon and luminous sunset sky above. Continue the entire distant city as far as the eye can see across the bottom half of the image where the foreground palace was. The roofs are viewed from a far away high vantage point, no foreground building is taller than the city. Keep the same elegant color grading and lavender-to-pink hues at sunset with hazy orange peach sunlight on the left. Photorealistic widescreen 16:9 panorama. No text, borders or graphic elements.

### public/meridian/facade.webp

Isolate the entire terracotta pink Hawa Mahal facade in the foreground from this photo. Produce a transparent PNG layer with all the intricate windows, ornament, chhatris and golden lights on the pink sandstone facade. Keep the same warm sunset light and architecture with precise cut out details of its skyline and pinnacles. The main front face of the palace fills the width and sits flush to the bottom edge of the canvas. Transparent above and around it, no sky, no hills, no other buildings, no ground, no text. Landscape aspect ratio.

## Kite scene

Created with built-in imagegen and converted to WebP. The foreground keeps its transparent sky.

### public/meridian/kite-sky.webp

Wide 16:9 cinematic fine art travel photograph. The luminous sky over Jaipur's old city in Rajasthan at clear early twilight. Seen from high above the pink city across its distant low rooftops to hazy layers of soft violet Aravalli hills. Place the horizon very LOW, only in the bottom 14 percent of the picture. The lowest sliver of the image shows hundreds of distant, small, slightly hazy terracotta and pale pink rooftops with pinpricks of glowing lights. The upper 86 percent is a bright, very soft airy sky fading from a luminous pale turquoise blue at the top to pale blush apricot and a glowing peach coral band at the horizon. A few wispy streaks of soft pink cloud at the far left and bottom, subtle natural variation, open empty sky in the center and right. Pastel, serene, luminous quality of light. Authentic photography, fine detail, soft film colors. No sun disk, no moon, no stars, no kites, no people, no foreground architecture, no water, no text or graphics. A photographic background layer to composite with other elements.

### public/meridian/chhatris.webp

A transparent VFX foreground layer for compositing, extremely wide horizontal 3:1 panorama. Photoreal travel photography in Jaipur, Rajasthan at luminous early twilight. ONLY the ornate skyline of historic Jaipur's pink sandstone palace rooftops stretching unbroken across the bottom edge, with the whole sky cut out to true transparent alpha. Vivid salmon, soft terracotta and milky cream limewash, beautifully delicate white floral detailing, railings, scalloped arches and small traditional domed Rajput chhatris with finials, deep ink blue shadows under the arches with a few warm glowing lamps. Panoramic view from an adjacent terrace roof. Composition is asymmetrical: a striking larger domed chhatri rises on the LEFT at x=16%, another small pavilion on the far right. The middle 60 percent stays low, a varied roofline of much smaller havelis and low parapets. Architecture is cropped by the bottom, left and right edges. Fine weathered details, soft light from the left. Leave transparent space between the pillars in the open pavilions. No background at all, no hills, no sky, no birds, no flags, no people, no water, no kites, no text or graphics. Landscape aspect.
