# A/B Test Showcase

A simple static gallery for your A/B tests: test name plus control, variation and Figma images.

## Files

```
showcase/
├── index.html      # page structure
├── styles.css      # all styling
├── data.js         # your test list — edit this
├── app.js          # rendering, tabs, image lightbox
└── assets/         # screenshots (replace the placeholder SVGs)
```

## Add a test

Open `data.js` and add one object per test:

```js
{
  name: "Test name",
  client: "Client name",              // optional
  date: "Nov 2026",                   // optional
  status: "Live",                     // optional: Live | Won | Lost | Draft
  description: "One-line summary.",   // optional
  images: {
    control: "assets/test-name/control.png",
    variation: "assets/test-name/variation.png",
    figma: "assets/test-name/figma.png"
  }
}
```

Recommended: put full-page screenshots (PNG/JPG) inside `assets/`. Cards crop from the top; click any image to open the full version.

## Features

- Responsive card grid (1 / 2 / 3 columns)
- Control / Variation / Figma tabs on every card
- Lightbox with previous/next and keyboard arrows (Esc to close)
- Broken image fallback so the page never shows an empty box
- Optional status badges: Live, Won, Lost, Draft — hidden by default via `SHOW_STATUS_BADGES` in `data.js` (set to `true` to show them)

## Host on GitHub Pages

1. Push this folder to a GitHub repo (with this folder as the repo root).
2. Repo → **Settings** → **Pages** → Source: **Deploy from a branch** → branch `main`, folder `/ (root)`.
3. GitHub serves `index.html` automatically.

If the showcase lives inside a bigger repo, move these files into the repo root or a `/docs` folder and select that folder in the Pages settings.
