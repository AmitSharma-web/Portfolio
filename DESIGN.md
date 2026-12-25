# Design notes

The brief: a portfolio that feels **hand-made with real effort**. Animated and premium, but personal rather than template-shiny. The concept comes from where Amit is from: **the mountains of Himachal Pradesh**. Ridgelines, contour maps, snow, paper and pine show up throughout, quietly.

---

## Concept in one line

> *A topographic map of a developer:* paper-and-ink in daylight, a moonlit range at night.

## Palette

Two moods, one set of tokens (`src/app/globals.css`). Every component uses tokens, never raw colours, so the theme switch recolours everything, including the 3D scene.

| Token | Light: "Morning in the hills" | Dark: "Night over Dhauladhar" | Used for |
| --- | --- | --- | --- |
| `--bg` | `#eeebe3` stone paper | `#0b0d12` night sky | page background |
| `--surface` | `#e4e0d5` | `#13161d` | cards, CV backdrop |
| `--fg` | `#17181c` ink | `#e8e6e1` snow-white | text |
| `--muted` | `#6c6860` | `#8b8d94` | secondary text, labels |
| `--line` | ink @ 12% | snow @ 10% | hairlines, borders |
| `--accent` | `#1e5b4b` deodar green | `#86d6bd` glacier mint | italics, highlights, active states |
| `--spark` | `#d4472f` Himachali apple red | `#ff6b57` | the full stop in the logo, cursor dot, scribbles. Used sparingly |
| `--terrain-*` | pale stone, white snow, green contours | slate rock, blue-white snow, mint contours | the 3D mountains |

**Rules:** one accent per view, and spark red only as punctuation, never for large areas. The Contact footer flips the page: `bg-fg text-bg`.

## Typography

| Role | Font | Notes |
| --- | --- | --- |
| Display (headings, name) | **Bricolage Grotesque** 600, tracking −0.04em | characterful grotesque; optical size + width axes enabled |
| Emphasis (one phrase per heading) | **Fraunces** italic, SOFT/WONK axes | the "human" voice: *built & shipped*, *so far*, *something good* |
| Body | **Geist** | neutral, very readable |
| Labels, data, meta | **Geist Mono**, uppercase, tracking 0.15–0.2em | coordinates, years, stacks, section indices |

Headings pair a grotesque line with an italic serif line. That contrast does a lot of the "designed by a person" work.

## Motion language

Two eases, used everywhere:

| Name | Curve | Used for |
| --- | --- | --- |
| `EASE_OUT` (expo-out) | `cubic-bezier(.16,1,.3,1)` | things *arriving*: reveals, fades, slides |
| `EASE` (quart in-out) | `cubic-bezier(.76,0,.24,1)` | things *moving between states*: menus, wipes, hover fills |

Principles:
1. **Arrive once.** Reveals play the first time something enters the viewport, then never again.
2. **Blur → sharp.** Text and blocks rise with a small blur that resolves, like a camera pulling focus.
3. **Physical, not floaty.** Hover effects use springs (`stiffness 150–300`), never linear tweens.
4. **Scroll is a timeline.** Some things are tied directly to scroll position rather than playing on a timer: the About paragraph inks in word by word, the Journey spine draws, the CV sheet stands up, and the Contact corners square off.
5. **Respect the user.** Everything reduces under `prefers-reduced-motion`.

### Catalogue

| Where | Effect | Built with |
| --- | --- | --- |
| Intro | **Namaste → dive.** 18 greetings glide past with a blur cross-fade (Namaste, नमस्ते, Pahadi "Ram Ram", ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ, வணக்கம், Hello, Hola, こんにちは, 你好…), each with its language underneath and a progress line. The pace breathes: it lingers on the first word, rushes through the middle and slows before the end. It lands on "anshu", which grows to full size; the letters turn into windows onto the site, then the camera dives through the **red dot**, so the page opens as one expanding circle. Repeat visits in the same session skip straight to the name | `components/intro/Intro.tsx`: SVG mask (letters + dot are holes), nested groups (grow around the screen centre, dive around the dot), `AnimatePresence` for greetings |
| Hero name | each character flips up from a mask in 3D (`rotateX −80° → 0`) while un-blurring | `SplitReveal` |
| Hero "MERN" | hand-drawn red underline draws itself | `Scribble` (SVG path, `pathLength`) |
| Hero on scroll | text drifts up and fades; the camera climbs | `useScroll` + `useTransform`; camera in `useFrame` |
| Theme toggle | a switch whose thumb stretches as it crosses and carries a sun that becomes a moon; the page recolours with a circular wipe from the switch | see *Micro-interactions* #1; View Transitions API |
| Nav links | label slides up, italic serif copy slides in | CSS transforms |
| Nav bar | hides on scroll down, returns on scroll up; turns into a frosted pill after 40px | `useMotionValueEvent` |
| Mobile menu | circular clip-path wipe from the menu button; items rise in | `clipPath` |
| Work list | filter tabs and search above the list; rows dim except the hovered one; a preview card follows the cursor and tilts in 3D with its speed; each row has a Links menu | see *Micro-interactions* #4, 7, 8, 9 |
| About paragraph | each word goes from 14% → 100% opacity as you scroll | `useScroll` per word range |
| Skill globe | every skill is a chip on a rotating 3D sphere (Fibonacci lattice + perspective projection). Front chips are big and sharp; back chips are small, faded and blurred. Drag to spin with inertia; it idles slowly, tips toward you as you scroll, and chips burst out from the centre on first view. Tilted orbit rings turn around a glowing core showing the tool count | `requestAnimationFrame` loop writing transforms directly; CSS 3D rings |
| Skill groups | rows flip up into place in 3D; hovering one rolls its title over like a cube face (grotesque → italic serif) and lights up only that group's chips on the globe | CSS `preserve-3d` cube, shared hover state |
| Journey | spine fills with scroll; dots pop in with a spring | `scaleY` from scroll progress |
| CV preview | the real CV, scaled; it lies back 38° and stands up as you arrive; tilts on hover | `rotateX` from scroll + pointer |
| Download CV | the button becomes its own progress bar, then a tick | see *Micro-interactions* #6 |
| Contact | footer corners square off on scroll; "good" gets the scribble; copy-email button flips to "Copied ✓" | Motion |
| Cursor (jelly) | dot + lagging ring; the ring **stretches along its direction of travel** and wobbles back to round when it stops; squishes on click; opens over links and becomes a labelled disc (`Visit`, `Code`, `PDF`, `Boing`…) over `[data-cursor]` | velocity → under-damped spring; nested rotate + scale |
| Magnetic | key buttons are pulled toward the pointer | `Magnetic` wrapper |

## Jelly

Squash and stretch, the oldest trick in animation, makes things feel soft and alive. It's used everywhere, but each piece stays small (`src/components/ui/Jelly.tsx` + keyframes in `globals.css`).

| Where | What happens | How |
| --- | --- | --- |
| Every heading letter | hover a letter and it squashes and stretches; the wobble ripples to the 2 letters on each side | `.jelly-char` + `jiggle()`; CSS `@keyframes jelly` / `jelly-soft`; reveal masks have extra padding so nothing clips |
| Project titles, the "anshu." logo | same letter jelly | `JellyText` |
| Portrait (About) | sits in a slowly morphing blob; leans and skews toward the pointer and stretches with its speed on **under-damped springs** (they overshoot and wobble); wobbles when you scroll fast; poke it for a big *boing*; the photo drifts inside like it's floating in gel | `JellyPhoto`: `useVelocity` + springs (damping 7), `useAnimate` keyframes, CSS `@keyframes blob` |
| Buttons (Let's talk, theme, scroll, Download CV, View online, email, copy) | wobble on hover, squish flat while pressed | `.jelly-hover` |
| Skill chips on the globe | each chip wobbles on hover | `.jelly-hover` on an inner pill (the outer span is positioned by the globe loop) |
| Cursor | stretches with speed, wobbles to rest | see the catalogue above |

All jelly turns off under `prefers-reduced-motion`.

## Micro-interactions

Ten small interactions, each doing a real job (`src/components/micro/` unless noted).

| # | Name | Where | What it does |
| --- | --- | --- | --- |
| 1 | Toggle Squash | nav theme switch (`ui/ThemeToggle.tsx`) | the thumb stretches in flight and rounds off on landing; the stretch comes from its actual speed |
| 2 | Hold to Confirm | footer, "Hold to replay the intro" (`HoldButton`) | fills over 1.1s and acts only when full; letting go drains it; works with a held Space or Enter |
| 3 | Magnetic Button | nav, hero, CV, contact (`ui/Magnetic.tsx`) | leans toward the pointer; measured from a box that never moves, so it doesn't chase itself |
| 4 | Tab Pill Glide | nav links and Work filters (`GlideTrack`) | one pill slides between tabs; in the nav it also marks the section on screen |
| 5 | Skeleton Handoff | project screenshots, portrait (`SkeletonImage`) | a placeholder shaped like the content shimmers, then cross-fades to the image |
| 6 | Button to Progress | Download CV, here and on `/cv` (`DownloadButton`) | flattens into a bar tracking the real download, then a tick; falls back to a normal link |
| 7 | Origin-Aware Menu | "Links" on each project (`ProjectMenu`) | live site, source, copy link; opens up or down by available space and grows from its trigger; full keyboard support |
| 8 | Search Expand | Work (`SearchExpand`) | an icon opens into a field that searches title, type, summary and stack; Escape clears and closes |
| 9 | Velocity Tilt | Work preview card (`sections/Work.tsx`) | leans on three axes with the pointer's speed and swings past level before settling |
| 10 | Liquid Heart | footer (`LiquidHeart`) | five taps fill it with sloshing liquid, then it splashes; saved in the visitor's browser only, so no like count is shown |

Small controls sit inside `data-quiet`, which keeps the cursor drop small so it doesn't cover them.

## The 3D hero

`src/components/three/` · three.js via React Three Fiber, custom shaders (no textures, no models, so it's tiny).

**Terrain** (`shaders.ts → terrainVertex/Fragment`)
- A 160×120 plane with 220×220 segments (140 on mobile).
- Height = **ridged multifractal simplex noise**, 6 octaves (`1 − |noise|`, squared, weighted by the previous octave). That produces sharp crests like real Himalayan ridges instead of soft hills.
- A **valley** is carved down the centre (`smoothstep` on |x|), so the camera flies between ranges.
- The noise coordinates scroll with time, so the terrain moves toward the camera and you appear to fly forward forever with no geometry updates.
- **Flat-shaded facets** from screen-space derivatives: `normalize(cross(dFdx(pos), dFdy(pos)))`.
- **Snow** settles where the terrain is high and faces upward.
- **Contour lines**: anti-aliased `fract(height)` bands using `fwidth`. This is the topographic-map look.
- **Fog** blends the distant range into `--terrain-sky`, which equals the page background, so the scene melts into the page.

**Snow particles:** 900 points; falling, swaying and looping all happen in the vertex shader, with soft round sprites.

**Behaviour**
- Intro: once the entry animation hands over, the range rises out of flat ground (`uRise 0.15 → 1`) while the camera swoops down from above. This is the "hero reveal".
- Mouse moves the camera and its look-at point, for gentle parallax.
- Scroll lifts the camera and tilts the view down as you leave the hero.
- Theme change: the shader colours *ease* to the new palette rather than snapping.
- Rendering stops completely when the hero is off-screen (`frameloop="never"`).

## Layout

- 12-column grid, `px-5` mobile / `px-10` desktop gutters, generous section padding (`py-28` → `py-40`).
- Each section opens with an **eyebrow** (`01 ── SELECTED WORK`), then a two-line heading (grotesque + italic serif).
- Section order follows what a recruiter wants: **Work → About → Skills → Journey → CV → Contact.**

## Small human touches

- Real coordinates of Ghumarwin in the hero and the CV footer: `31.44° N · 76.71° E`.
- A live clock in IST in the nav and footer.
- "Namaste! I'm Anshu, or officially, Amit Sharma."
- An "AS" monogram card with a mountain silhouette, standing in for a photo.
- A barely-there paper grain over everything.
- Footer: "Designed & built by hand in Himachal Pradesh".
