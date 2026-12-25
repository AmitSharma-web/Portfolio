# Setup & maintenance guide

Everything you need to run, edit, rebuild and deploy the portfolio.

---

## 1. Requirements

| Tool | Version used | Check |
| --- | --- | --- |
| Node.js | 20+ (built on 26) | `node -v` |
| npm | 10+ | `npm -v` |
| Microsoft Edge or Google Chrome | any recent | only needed for `npm run cv:pdf` |

## 2. Install & run

```bash
cd portfolio
npm install
npm run dev
```

Open http://localhost:3000.

> **"Another next dev server is already running"**: a dev server is already running, often one started by Claude's preview. Use the URL it prints, or stop it first: `taskkill /PID <pid> /F` (Windows).

## 3. What was installed, and why

```bash
# created with
npx create-next-app@latest portfolio --ts --tailwind --eslint --app --src-dir --import-alias "@/*" --turbopack

# animation + scroll
npm i motion gsap @gsap/react lenis clsx

# 3D
npm i three @react-three/fiber
npm i -D @types/three
```

| Package | Used in | For |
| --- | --- | --- |
| `motion` | almost every section | reveals, springs, scroll-linked values, presence animations |
| `lenis` | `providers/SmoothScroll.tsx` | smooth inertial scroll |
| `gsap` | `providers/SmoothScroll.tsx` | its ticker drives Lenis; ScrollTrigger is available for pinned scenes |
| `@gsap/react` | (available) | `useGSAP` hook for future GSAP timelines |
| `three`, `@react-three/fiber` | `components/three/*` | the 3D mountain hero |
| `clsx` | (available) | conditional class names |

Fonts come from `next/font/google` (self-hosted at build time): Bricolage Grotesque, Fraunces, Geist, Geist Mono.

## 4. Editing content

**Everything lives in [`src/lib/data.ts`](src/lib/data.ts).**

| You want to… | Edit |
| --- | --- |
| Change name, role, intro, email, socials | `site`, `socials` |
| Rewrite the About paragraph or facts | `about` |
| Add or remove skills | `skillGroups` |
| Add a project | push a new object into `projects` (see below) |
| Update education / timeline | `journey` |

### Adding a project

```ts
{
  slug: "my-app",                     // unique, lowercase
  title: "My App",
  kind: "What it is, in 2–4 words",
  year: "2026",
  summary: "One or two sentences: what it does and what's interesting technically.",
  stack: ["Next.js", "MongoDB"],
  live: "https://my-app.vercel.app",  // optional
  code: "https://github.com/AmitSharma-web/my-app", // optional
  image: "/projects/my-app.png",      // optional: put the file in public/projects/
  palette: ["#e9a23b", "#3b2a1a"],    // cover colours used when there is no image
}
```

**Screenshots:** 1440×900 PNG or JPG works best. To capture one automatically (Windows):

```powershell
& "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" --headless=new --hide-scrollbars --window-size=1440,900 --virtual-time-budget=10000 --screenshot="$PWD\public\projects\my-app.png" https://my-app.vercel.app
```

### Changing your photo
The About portrait is `public/me.jpg` (path set by `site.photo` in `data.ts`). Replace the file with another photo, ideally square or 4:5, at least 800 px wide, with your face near the centre. The blob shape and the jelly effect apply automatically.

## 5. Theme colours

Colours are CSS variables in [`src/app/globals.css`](src/app/globals.css): one block for `.light`, one for `.dark`. The 3D terrain reads `--terrain-*` from the same place, so changing those recolours the mountains too. See [DESIGN.md](DESIGN.md#palette).

## 6. Regenerating the CV PDF

The CV page (`/cv`) is built from `data.ts`. After you change content:

```bash
npm run build
npm start                 # serves on :3000
# in a second terminal:
npm run cv:pdf            # writes public/Amit-Sharma-CV.pdf
```

Use another port with `npm run cv:pdf -- http://localhost:3100/cv`. You can also open `/cv` in a browser and press **Print → Save as PDF** (A4, margins none, background graphics on).

> Keep the CV to one page. If it overflows, shorten summaries or show fewer projects (`projects.slice(0, 6)` in `components/cv/CVDocument.tsx`).

## 7. Checks before you publish

```bash
npm run lint     # React Compiler + Next rules
npm run build    # type-check + production build
```

Then manually check:
- light and dark theme (toggle in the nav)
- a phone-sized window (Chrome DevTools → device toolbar)
- "Download CV" downloads the PDF; "View online" opens `/cv`

## 8. Deploying (Vercel, free)

1. Push the `portfolio` folder to a GitHub repo (for example `AmitSharma-web/portfolio`).
2. Go to vercel.com → **Add New → Project** → import the repo.
3. Framework preset: **Next.js**. If the repo root is the parent folder, set **Root Directory** to `portfolio`.
4. Deploy. Every push to `main` redeploys automatically.

Set your custom domain under **Project → Settings → Domains**.

## 9. Troubleshooting

| Problem | Fix |
| --- | --- |
| 3D hero is blank | Your browser or GPU has WebGL disabled. The rest of the site still works. Check `chrome://gpu`. |
| Animations feel off or missing | Windows *Settings → Accessibility → Visual effects → Animation effects* turned off makes the site use reduced motion, on purpose. |
| `Port 3000 is in use` | Another dev server is running; use the port it suggests or stop the other one. |
| Changes to `data.ts` not in the PDF | Re-run the build and `npm run cv:pdf`. The PDF is a file and won't update itself. |
| Lint error "Cannot call impure function during render" | React Compiler rule: move `Math.random()` / `Date.now()` into effects, event handlers or module scope. |
