# SkillSwap image prompts for ChatGPT

Use these in ChatGPT (image generation). Each image has a file name. Download it, rename it exactly as shown, and put it in the `assets/` folder next to `skillswap-platform-preview.html`. Reload the page and the image replaces the built-in 3D art automatically. Any image you skip keeps the built-in version.

```
DB/
├── skillswap-platform-preview.html
└── assets/
    ├── hero-3d.png
    ├── coin-3d.png
    ├── cat-programming.png ...
    └── avatars/1.png ...
```

## How to get consistent results

1. Start one ChatGPT chat and paste the **style guide** below first. Ask it to "use this style for every image in this chat".
2. Then send the prompts one at a time in the same chat.
3. For icons, always ask for a **transparent background** and **PNG**.
4. If an image has text or letters in it, reply: "Regenerate with no text, letters or numbers anywhere."
5. If the colours drift, reply: "Use exactly #0B57D0 blue and #F6B400 gold as the main colours."

---

## Style guide (paste this first)

```
You are creating a set of images for "SkillSwap", a platform where people trade skills using credits instead of money.

Visual style for every image in this chat:
- Soft 3D clay render, like a modern Blender illustration with smooth rounded shapes and slightly glossy surfaces.
- Soft studio lighting from the top left, gentle ambient occlusion, soft contact shadows.
- Colour palette: primary blue #0B57D0, light blue #D3E3FD, deep blue #0842A0, gold #F6B400 for coins and rewards, mint #1EA672 and coral #FF6B57 as small accents. Mostly blue and gold.
- Friendly, premium and calm, similar to Google or Apple product illustrations.
- Clean composition, lots of breathing room, no clutter.
- Absolutely no text, letters, numbers, logos or watermarks anywhere in the image.
- Unless I say otherwise: transparent background, PNG, object centred.
Reply "Ready" and wait for my prompts.
```

---

## 1. Hero illustration → `assets/hero-3d.png`
Size: 1536 × 1024 (landscape), transparent background.

```
A floating 3D scene that represents "trading skills". In the centre, two rounded hands reach toward each other from the left and right. Between them, a glossy gold coin with two curved arrows engraved on it floats and swaps places with small skill objects: an acoustic guitar, a laptop showing simple code brackets (shapes only, no characters), an open book, a camera, and a chef's whisk. The objects orbit loosely in a gentle arc. Add a few small blue rounded cubes and soft spheres floating around for depth. Blue and gold palette, soft clay 3D, top-left lighting, transparent background, no text.
```

## 2. Credit coin → `assets/coin-3d.png`
Size: 1024 × 1024, transparent background.

```
A single thick glossy gold coin, viewed at a three-quarter angle so its edge is visible. On its face, two curved arrows chase each other in a circle (a swap symbol), embossed. Slight rim highlight, warm reflections, soft shadow under it. Gold #F6B400 with darker amber edges. Transparent background, no text or numbers.
```

## 3. App icon / 3D logo → `assets/logo-3d.png`
Size: 1024 × 1024, transparent background.

```
A 3D app icon: a rounded square tile (iOS style squircle) in glossy gradient blue from #5B9BFF at the top left to #0842A0 at the bottom right, with a soft glass highlight on the top half. On the tile, two thick white rounded arrows pointing in opposite directions, one above the other (a swap symbol). A small glossy gold coin sits on the top right corner of the tile, overlapping its edge. Soft shadow below. Transparent background, no text.
```

## 4–11. Category icons (one per prompt)
Size: 1024 × 1024 each, transparent background.

Send this intro once:
```
Next I need 8 category icons in the same set. Each one: a single chunky 3D object, centred, slightly tilted, soft clay style, same lighting and scale across the set, small floating accent shape next to it, transparent background, no text.
```

Then one prompt each:

| File | Prompt |
|---|---|
| `assets/cat-programming.png` | `A rounded blue laptop with a glowing screen showing simple angle-bracket shapes </> made of light (shapes only, not letters), a small gold cube floating beside it.` |
| `assets/cat-design.png` | `A pink and coral artist palette with blobs of blue, gold and mint paint, a rounded paintbrush resting across it.` |
| `assets/cat-languages.png` | `Two overlapping rounded speech bubbles, one mint green and one blue, with small abstract dots inside (no letters), a tiny gold globe floating nearby.` |
| `assets/cat-music.png` | `A purple acoustic guitar with a rounded body, a floating glossy music note beside it.` |
| `assets/cat-business.png` | `A blue rounded briefcase with a gold clasp and a small rising bar chart made of three rounded bars next to it.` |
| `assets/cat-cooking.png` | `An orange chef's pot with a lid slightly open and soft steam swirls, a wooden spoon leaning on it.` |
| `assets/cat-fitness.png` | `A red-coral dumbbell with rounded weights, a small mint water bottle beside it.` |
| `assets/cat-photography.png` | `A gold and blue retro camera with a big glossy lens, a small floating photo frame shape beside it.` |

## 12–14. "How it works" steps
Size: 1024 × 1024 each, transparent background.

| File | Prompt |
|---|---|
| `assets/step-1.png` | `A friendly rounded 3D character (simple, no face details, pill-shaped body) standing next to a small blue whiteboard with abstract shapes on it, teaching. A graduation cap floats above. Blue palette with gold accent.` |
| `assets/step-2.png` | `A stack of glossy gold swap coins with one coin flipping in the air between two rounded blue hands, one giving and one receiving.` |
| `assets/step-3.png` | `Three rounded 3D speech bubbles stacked loosely, the front one holding five glossy gold stars in a row, a mint check-mark badge floating beside them.` |

## 15. "Start teaching" banner art → `assets/cta-teach.png`
Size: 1536 × 1024, transparent background. This sits on a dark blue banner, so keep it bright.

```
A bright 3D composition for a dark blue banner: a rounded light-blue podium with a small open laptop on it, gold swap coins spilling from the laptop and floating upward, a white graduation cap and a few small mint and coral rounded shapes around it. Bright, high-contrast colours so it stands out on dark blue. Transparent background, no text.
```

## 16. Empty state → `assets/empty-state.png`
Size: 1024 × 1024, transparent background.

```
A calm 3D illustration for an empty list: a rounded light-blue tray or inbox, empty, with a single gold swap coin resting beside it and a tiny paper plane floating above. Very simple, lots of empty space. Transparent background, no text.
```

## 17. Teacher avatars (optional) → `assets/avatars/1.png` … `assets/avatars/13.png`
Size: 1024 × 1024, square. These replace the coloured initials. File `0.png` is you (Omar).

Send this intro once:
```
Now create 3D clay-style portrait avatars in a consistent set: head and shoulders, friendly smile, looking at the camera, soft studio light, plain solid pastel background in the colour I give, square crop, no text. Stylised and cute, like a modern 3D avatar, not photorealistic.
```

Then one line each (file → description, background):

| File | Description |
|---|---|
| `0.png` | Omar, young Jordanian man, short dark hair, light beard, blue hoodie. Background light blue. |
| `1.png` | Layla, Arab woman in her 30s, shoulder-length dark hair, glasses, teal blouse. Background mint. |
| `2.png` | Yusuf, man in his 30s, curly dark hair, warm smile, orange shirt. Background peach. |
| `3.png` | Noor, young woman wearing a soft lilac hijab, minimalist style. Background lilac. |
| `4.png` | Hassan, man in his 40s, short beard, denim jacket, guitarist vibe. Background coral. |
| `5.png` | Mariam, woman in her 40s, elegant navy hijab, confident smile. Background sky blue. |
| `6.png` | Khalid, man in his 30s, neat beard, white shirt and navy blazer. Background light grey-blue. |
| `7.png` | Sara, woman in her 30s, dark hair in a bun, chef apron. Background warm yellow. |
| `8.png` | Ahmed, man in his late 20s, short hair, black t-shirt, developer look. Background lavender. |
| `9.png` | Dana, woman in her 20s, wavy brown hair, camera strap on shoulder. Background orange. |
| `10.png` | Tariq, athletic man in his 30s, shaved head, sports top. Background light blue. |
| `11.png` | Lina, woman in her 20s, short bob haircut, creative style, mustard sweater. Background pink. |
| `12.png` | Zaid, man in his 50s, grey hair, warm smile, traditional embroidered collar. Background sand. |
| `13.png` | Huda, woman in her 30s, light grey hijab, smart casual. Background mint. |

---

## Bonus prompts (for the report, slides or social posts)

**Report cover** (1536 × 1024, white background):
```
A wide 3D hero image for a project report cover: the SkillSwap swap coin large in the centre, surrounded in a gentle circle by the eight category objects (laptop, palette, speech bubbles, guitar, briefcase, cooking pot, dumbbell, camera), on a soft white-to-light-blue gradient background. Plenty of empty space at the top for a title. No text.
```

**Phone mockup** (1024 × 1536, light background):
```
A 3D render of a modern smartphone standing at a slight angle on a light blue rounded podium, the screen showing a clean light-themed app with abstract rounded cards and a blue button (UI shapes only, no readable text). Gold coins and a small mint cube float around the phone. Soft studio light, light background.
```
After this one, you can paste a real screenshot of the app onto the phone screen in any image editor.
