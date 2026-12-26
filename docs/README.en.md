[Go back](../README.md)
[Leer en español](README.es.md)

# Web portfolio

A web portfolio that opens with an **interactive pond**: koi fish swimming on their own, a duckling that follows your cursor, ripples on the water, lanterns and petals. Click or tap the water to drop crumbs and the fish will go and eat them. Built with HTML, CSS and JavaScript.

## Structure

```
portfolio/
├── index.html
├── README.md                  (my introduction)
├── assets/
│   ├── css/style.css
│   └── js/main.js
└── docs/
    ├── README.es.md
    ├── README.en.md           (this file)
    └── img/portfolio-banner.svg
```

## Running the site on your computer

- **Double-click `index.html`**: it works.
- **With a local server** (recommended, as it's the closest to GitHub Pages). Open a terminal in the folder where `index.html` is and run:
  - Windows: `py -m http.server 8000`
  - Mac / Linux: `python3 -m http.server 8000`

  Then open <http://localhost:8000> in your browser.

You need an internet connection to load the Google Fonts.

## Publishing on GitHub Pages

1. Upload the folder to the repository (for example, `portfolio`).
2. On GitHub: **Settings → Pages**, branch `main`, folder `/ (root)`.
3. Your page will be at `https://YOUR-USERNAME.github.io/portfolio/`.

All paths are relative (`assets/...`), so it works inside a subfolder without any changes.

## Languages

The page detects the browser language (Spanish if it starts with "es", English otherwise) and has an **EN / ES** button in the menu. It remembers each visitor's choice.

The texts in both languages are in the `TEXTOS` block in `assets/js/main.js`. **Edit your texts there**: whatever you write inside `index.html` is only a fallback while the page loads, and it gets replaced by the content of `TEXTOS`.

To add a line under your name: in `index.html`, inside `<div class="title">`, add `<p data-i18n="frase"></p>`, and in `TEXTOS` (in both `es` and `en`) add `frase: 'your text'`.

## Customizing

| I want to change... | Where |
| --- | --- |
| My name | `<h1>` and `<title>` in `index.html` |
| Projects, "About me" and other texts | `TEXTOS` block in `assets/js/main.js` |
| My email | `.mail` link in `index.html` |
| Site colors | `:root` variables in `assets/css/style.css` |
| Number of fish | The number `6` in `for (let i = 0; i < 6; i++)` in the fish section (`PECES`) |
| Fish colors | The `PAL` list |
| Fish shape | The `prof` list |
| Swimming speed | `this.v` in the `Fish` constructor |

## Math concepts used

| Concept | What it does here |
| --- | --- |
| `Math.sin` / `Math.cos` | Back-and-forth motion (lights, duck, lanterns, fish undulation) |
| `Math.atan2(dy, dx)` | Finds the angle towards a target (food, cursor) |
| `Math.hypot(dx, dy)` | Distance between two points (Pythagoras) |
| Angle normalization | Turning the short way instead of going all the way around |
| Interpolation (lerp) | Smooths turns and movement by closing a fraction of the gap each frame |
| Perpendicular vector `(-sin, cos)` | Draws the sides of the fish and offsets its segments |
| Exponential decay `a *= .975` | Fades out the ripples |
| `%` operator | Does something every certain number of frames |

## Accessibility

- Respects the system's **reduced motion** preference.
- The animation pauses when the pond is out of view.
- The canvas is hidden from screen readers; the actual content is regular text.

## Credits

Idea inspired by an Instagram video about a pond-shaped portfolio. The code and drawings were made from scratch, with some help from Claude on the documentation and the more complex math.