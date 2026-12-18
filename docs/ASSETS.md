# Źródła i licencje

Pliki w `public/` działają lokalnie. Podczas gry przeglądarka nie łączy się z usługami generowania grafik, z CDN ani z NASA.

| Plik lub element | Źródło i obróbka |
| --- | --- |
| `kenzo.webp`, `morning.webp`, `valley.webp` | Tymczasowy Kenzo i panorama PawTown w trzech proporcjach. Wbudowane narzędzie OpenAI ImageGen, 17.12.2026. |
| `pawtown.webp` | Oryginalny logotyp z przezroczystością, ta sama sesja ImageGen. |
| `plaza.webp` | Mapa 1536 × 1024, ta sama sesja. Druga wersja ma otwarte wejście do parku. |
| [cafe.webp](../public/cafe.webp) | Kawiarnia Biscuita, 581 460 B. OpenAI ImageGen, 18.12.2026. |
| [observatory.webp](../public/observatory.webp) | Obserwatorium Kenza, 692 430 B. OpenAI ImageGen, 18.12.2026. |
| Szkic Wielkiego Wozu, serwetka, piłka, planety i ich orbity | Kod projektu w [Activities.tsx](../src/Activities.tsx) i [activities.css](../src/activities.css), SVG, CSS, ikony Lucide i kadry z własnych plansz. Model planet jest ilustracją bez zachowanej skali. |
| `dogs/*.webp` | Osiem postaci z przezroczystego arkusza ImageGen. Wyodrębnione do osobnych plików 288 × 288. Kolejność ras w [breeds.ts](../src/breeds.ts). |
| Animacje, cienie i efekty dźwiękowe | Kod projektu, Phaser, CSS i Web Audio. Brak próbek audio. |
| Nunito Variable | Lokalny pakiet `@fontsource-variable/nunito`, SIL OFL 1.1. |
| Ikony | `lucide-react`, warunki ISC oraz MIT dla części Feather. |
| Pytania | Opracowanie własne, [źródła faktów](ASTRO_SOURCES.md). |

Wyniki generowania powstały z opisu, bez zdjęć właściciela i materiałów cudzych gier. Do eksportu WebP i podziału arkusza użyto lokalnie sharp 0.35.6. Oryginały PNG z narzędzia pozostawiono w jego katalogu, nie są potrzebne grze. Poniżej zapisano prompty. W przypadku edycji wejściem była poprzednia ilustracja danego motywu.

[Informacje o prawach i licencjach dystrybucyjnych](../public/THIRD_PARTY_NOTICES.txt) trafiają także do buildu. Przed komercyjną publikacją potwierdzić warunki wykorzystania wyników generowania dla konta właściciela i sprawdzić nazwę oraz znak graficzny. Żadnej grafiki nie oznaczono jako domeny publicznej.

## Prompty ImageGen

### Sprint 03 · wnętrza · 18.12.2026

Wbudowane narzędzie OpenAI ImageGen otrzymało [plac PawTown](../public/plaza.webp) jako wzorzec stylistyczny obu nowych plansz. Oryginał zachowano. Każda plansza ma 1536 × 1024 px. Lokalny sharp 0.35.6 wyeksportował WebP z jakością 90. W grze obrazy są nieruchomym tłem. [Definicje lokacji](../src/locations.ts) opisują osobno miejsca osiągalne dla psa, przeszkody i interaktywne fragmenty obrazów. Nie dodano zależności wykonawczych. Warunki wykorzystania wyników generowania należy potwierdzić przed publikacją tak samo jak przy pozostałych ilustracjach.

Wspólna część opisu obu wnętrz

```text
Use the reference image of PawTown plaza for art style only. Make a completely new full-bleed INTERIOR gameplay map for the same game, landscape 3:2, 1536 by 1024. Same high, nearly top-down 3/4 orthographic camera with parallel verticals and horizontal back wall. Absolutely no outside or sky around the edges. Warm expressive rich storybook ink, clean dark fine outlines and painterly cel shading like the original, luscious colors, cozy inviting. Beautiful finish of a premium 2D RPG environment. No characters or animals, no people, no interface, no lettering or numbers, no logos, no labels. The actual FLOOR is the main subject: give the player a very large uncluttered open walking space throughout the center of the image, the middle 54% of width from y=36% to the bottom MUST remain wide open flat floor, beautifully textured but no objects. Furniture must hug perimeter. Camera looking DOWN. One clear exit at the VERY BOTTOM CENTER facing viewer: gap between two short walls with an inset horizontal wooden threshold and a cute woven welcome mat reaching inward.
```

Dalsza część opisu kawiarni

```text
Inside Biscuit's cheerful pastry cafe. Sunlit, buttery golden morning, strawberry red accents, honey colored timber, hanging plants, tiny white flowers, striped red-and-cream scalloped awning over the service area, charming golden paw details. Cozy windows with distant green sparkle. Along the TOP CENTER put one long low horizontal cherrywood pastry counter, its front edge at y=33%, with elegant glass display of golden STAR biscuits, croissants, a shiny vintage copper espresso machine and a cup of cappuccino, a little bell. Rear wall shelves with coffee cups. LEFT edge contains two small round cafe tables with cute gingham chairs and flower vases grouped along the wall. RIGHT edge has a lovely red upholstered sofa booth with a tiny table and lamp, and leafy potted plants on the margin. Peaceful soft sunlit shadows falling across the pale honey parquet open dancefloor. A very subtle inlaid paw print medallion made from wood at center. Charming lavish detail on perimeter, simple center.
```

Dalsza część opisu obserwatorium

```text
Inside Kenzo's magical astronomical observatory. Rich midnight indigo and ultramarine, luminous teal glass, polished warm brass and honey wood. Room is full of luminous warm highlights. Large arched galaxy windows in the top wall show a rich navy night sky full of stars. Hero object in the TOP CENTER is an ornate large functional brass refracting telescope with blue lens, pointed toward the sky, tilted diagonally on a wooden tripod and circular pedestal; fit the entire telescope and base within top 37% of image. LEFT side contains an antique writing table with a spread open luminous blue constellation sky chart and books in stacks, near bookshelves. RIGHT wall has a beautiful golden mechanical tabletop orrery with recognizable gold ringed Saturn and colorful planets and a floor lamp. A blue scarf with small gold stars drapes on a chair near edge. At the center of the light walnut parquet floor, a very large beautiful FLAT round inlaid cobalt blue and gold compass rose star mosaic, freely walkable. Warm light falling in patches across the floor. Cozy collections of books plants and lamps in corners. No floating objects above the playable floor.
```

### Sprint 02 · `public/npcs/kenzo.webp`

Wbudowane OpenAI ImageGen wygenerowało dedykowany sprite Kenza na podstawie dwóch istniejących grafik projektu. `public/kenzo.webp` jest wzorcem wyglądu postaci, a `public/dogs/husky.webp` wzorcem stylu i skali. Obie grafiki zachowano bez zmian. Lokalny sharp 0.35.6 wyeksportował przezroczysty WebP 320 × 320, jakość 93, 42 564 bajty. Plik służy w scenie, rozmowie, AstroQuizie, informacji o grze i jako ikona. Nie dodano zależności wykonawczej. Obowiązuje ta sama weryfikacja przed publikacją co dla pozostałych ilustracji.

```text
Create a single transparent-background 2D game character sprite, 1:1 square format, one dog and absolutely nothing else. Reference 1 is the hero KENZO — adapt his precise identity, head tilt, blue eyes, navy fur, cream eyebrows and fluffy ruff, pink inner ears, smiling face, blue constellation scarf with a gold Saturn pendant. Reference 2 shows the common husky avatar used in the game — match its camera, scale, legible thick ink outlines, simple cel-shaded detail and color palette only. Kenzo must have a noticeably different silhouette and character. He is a confident, slightly older astronomer. Make a very expressive fluffy husky, large tousled forelock, plump mane, bright intelligent blue eyes, bushy plume tail swept up behind him, ears perked, head cocked inquisitively. Stand on all FOUR paws, three-quarter view facing slightly LEFT, like ref 2, one front paw lifted in a playful walking gesture. His iconic long trailing royal cobalt blue bandana with two visible ribbon ends flies out to the RIGHT, gold trim and 3 bold golden sparkles. In the center of the scarf, a single oversized unmistakable GOLDEN SATURN PENDANT (a sphere with a diagonal planetary ring encircling it, NOT a star, NOT a disc) that must be clearly readable at 100px tall. Keep the beautiful warm cream, midnight indigo and gold of ref 1. Chibi 2D RPG sprite proportions and cohesive clean dark outline. Polished hand drawn. Center, fill 94% of square from ears to feet, leave narrow transparent margins. Transparent alpha background, no ground or shadow, no glow, no text, scenery, sticker surround or other objects.
```

### kenzo.webp

```text
Use case: illustration-story. Create the final edge-to-edge illustrated background key art for the title screen of an original cozy dog village game. 16:9 landscape panoramic composition, high resolution. NO writing, no game UI, absolutely no text or logo. It is an unbelievably charming, breezy sunny summer morning. Vivid azure sky with fluffy luminous clouds and a few fine dreamy stars. A warm whimsical storybook village in a green mountain valley below, a little sparkling river, charming small orange-roofed half-timber cottages and a landmark blue domed telescope observatory on a hill in the middle distance at center. Framing leaves at the very top corners and big foreground daisies, tiny yellow blooms, wildflowers and sunlit green grasses along bottom edge.
VERY IMPORTANT COMPOSITION: The protagonist is ONE large lovable stylized fluffy husky, KENZO, sitting on the grassy ridge in the RIGHT THIRD, centered at x=74%, looking slightly left towards us with intelligent sparkling sky blue eyes, a lively smile showing a little pink tongue, dark navy slate fur with creamy white muzzle and white eyebrow dots, soft pink inner ears, and a flowing royal blue triangular bandana with embroidered little gold stars and a gold Saturn planet pendant around his neck. Fluffy curled tail at right. Large friendly face. His entire silhouette from ear tips at 18% to paws at 86% of canvas height, charming dynamic posture. Warm rim light. LEFT HALF is environment with lots of light open simplified sky and distant pale blue hazy hills, reserved for overlay that I will add later; horizon low. No other characters. 
Premium modern hand-drawn 2D game splash illustration, expressive clean inked lines of varying weight, rich vibrant cel shading and painterly gouache background, bright sun dapple, saturated lively turquoise blue and spring green foliage, nostalgic beautiful hand-painted anime film atmosphere with a polished playful mascot design. High clarity, graphic readable shapes, intricate crafted details, coherent perspective, inviting, NOT 3D, no photorealism, no generic vector art.
```

### morning.webp

```text
Composition edit. Recompose this exact 2D game title illustration to a tall portrait phone wallpaper 9:19.5. Kenzo the husky with his gold Saturn charm now sits at horizontal CENTER, exactly the middle of the canvas (x 50%, y 52%) with ears at y=34% from top and paws at y=71% of total height. Keep him bright and large. Keep top third clear light blue sky space with a few clouds, keep village with observatory in background and river. Fill bottom quarter with lush sunlit meadow grass, flowers and daisies. Keep the same warm hand-illustrated style, same colors and character and grin. NO text, NO logo, no UI.
```

### valley.webp

```text
Outpaint the left and right sides of this portrait wallpaper to make a 4:5 PORTRAIT TABLET game wallpaper. This is purely a horizontal expansion. Preserve the central 65% of the image exactly as given. Extend the village, river and grassy meadow, flowers, fluffy clouds and sunlit tree details out to both sides. Keep the SAME HEIGHT AND SCALE of Kenzo the husky at x=50% in the center. Ear tips at y=31% from top, paws at y=71% as in the input image. The top 30% MUST be uninterrupted open blue sky and the lower 28% MUST be uninterrupted lush flowering meadow for future title and controls. Same polished hand drawn illustration and warm colors. NO text, NO logo, NO UI.
```

### pawtown.webp

```text
Use case: logo-brand. Design a gorgeous, iconic professionally hand-lettered game logotype reading exactly "PawTown" (capital P and T, all one word, ON ONE SINGLE LINE, baseline slightly arched). Wide 3:1 canvas. Transparent background. Only the wordmark. Bold bouncy custom chunky rounded bubble lettering, playful and joyous, first "Paw" in warm golden yellow with soft orange dimensional bottom facets, "Town" in ivory cream white with pale warm bevel, all joined by one thick dark chocolate brown outline with deeper dimensional dark chestnut bottom extrusion like a cutout sticker and a fine cream outer keyline. Charming glossy ivory glints delicately painted near letter tops. Incorporate a small chocolate paw print into the round letter o. A small tilted golden ringed Saturn planet with hand inked dark brown border floating just above the right side of the word and a few small golden four-point sparkle stars glinting near the wordmark edges. Modern polished 2D illustrated cozy game title, clear at small sizes, clean visual hierarchy. The letters should fill width and be very legible and large. No other words, no dogs, no badge, no banner, no backdrop or scene. NOT stacked.
```

### dogs/*.webp

```text
Use case: stylized-concept. A game sprite sheet with exactly 8 small adorable, expressive quadruped DOG characters on TRANSPARENT background. Wide landscape 2:1, STRICT grid 4 columns x 2 rows, 8 separate equal square cells without visible lines. One full-body stand-alone dog exactly centered in each cell with generous fully transparent even margins on each side. All the dogs are the same scale, chibi proportions with oversized cute heads and tiny bodies, seen from slightly elevated front three-quarter view looking a bit towards LEFT, STANDING ON ALL FOUR PAWS, tails raised, ears expressive, friendly smiles. Beautiful polished fully inked 2D hand drawn character art for a cozy RPG, thick dark chocolate navy outlines, vibrant warm cel shading with graphic highlights, shiny eyes with white glints, recognizable silhouettes, consistent style. Each dog has a colorful bandana. No drop shadows, no backgrounds, no words, no numbers, no border, no UI. 
Order strictly as follows from left to right:
FIRST ROW: 1. honey golden retriever with floppy ears and red bandana, 2. caramel orange and cream Shiba Inu with curly tail and green bandana, 3. fluffy black and white Border Collie with sky blue bandana, 4. dark navy and creamy white Husky with bright blue eyes, fluffy tail and royal blue bandana with golden star and gold pendant.
SECOND ROW: 5. long low chocolate brown dachshund with orange bandana, 6. beige pug with black face wrinkled muzzle and purple bandana, 7. tan and black German shepherd with black muzzle and red bandana, 8. orange and white Corgi with huge ears and teal bandana.
All 8 dogs fully visible tip of tail to paws, no touching or overlap.
```

### Szkic placu przed otwarciem parku

```text
Use case: stylized-concept. A beautifully crafted full playable game environment map background with no characters, for a top-down village exploration RPG game, 3:2 landscape. Fine clean ink outlines, vivid 2D hand drawn, highly polished cozy game art with cel shading and painterly texture. Standard 3/4 elevated TOP DOWN orthographic game camera looking down, no horizon, no sky. A sunny, charming compact village square surrounded by bright spring grass, trees with round plump canopies, lush detailed bushes, flowerbeds of colorful daisies, little wooden fences and cute props clustered along the edges. Warm inviting color harmony. Soft shadows. Readable, clean, charming. Match natural scale, no gradients. 
Layout: ONE connected map. Make 60% of the map clear walkable grassy grounds and wide warm sandy paths. The focus is a very wide open circular warm sand cobblestone sun plaza in the center with subtle inlaid star design on the ground, absolutely no obstacles in the plaza. Center is EMPTY. Upper-left corner of the map is an adorable quaint European cafe building with red tiled roof, striped red awning, coffee cup sign, two outdoor chairs. Upper-right corner is a whimsical astronomy observatory with a deep blue dome decorated with gold stars and a telescope poking out, small stone steps down. The top middle between these two buildings is a few trees and shrubs with a park bench. Lower left is an open grassy dog park play area with a little red and white agility jump, a ball and a little fence. Lower right corner contains a small sparkling turquoise pond and reeds, water lilies. Wide open footpaths radiate from the central plaza to these four corners and through the lawns. A few lantern posts by edges. Chunky foreground trees and flowers frame borders, but avoid covering paths. There is NO fountain, NO text, NO people, NO animals, NO characters, NO dogs. Absolutely NO UI, NO icons, NO game overlay or labels, no border, no watermark. A single seamless richly illustrated overhead playfield, edge-to-edge. Not pixel art, not 3D.
```

### plaza.webp

```text
Precise object edit to this orthographic game map background. Keep illustration and all positions, placement and scale exactly the same, only remove the top right quarter of the small low wooden fence enclosing the dog agility park in the lower left of the map so that characters can walk into the dog park from the central plaza through a generous wide OPEN GAP with grass. No gate, total opening. Specifically completely erase the part of the fence between (x=320,y=646) and (x=472,y=792) and fill the gap with normal grass to allow an easy access from the central square towards the red ball. Keep lower half of the fence and top left part of fence, ball and jump, all trees, cobbles, pond, buildings and other details, aspect ratio and entire framing unchanged. No text.
```
