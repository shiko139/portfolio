# Shady Ehab — Interactive Portfolio (EN / AR)

Live bilingual portfolio designed to match the visual identity of [github.com/shiko139](https://github.com/shiko139) — **Obsidian Dark** (`#0D1117` / `#161B22`) with electric blue (`#58A6FF`), AI purple (`#8957E5`), emerald green (`#3FB950`), and a full **Light Mode** toggle.

**Live Site:** [https://shiko139.github.io/portfolio/](https://shiko139.github.io/portfolio/)  
- English (LTR): [https://shiko139.github.io/portfolio/en.html](https://shiko139.github.io/portfolio/en.html)  
- Arabic (RTL): [https://shiko139.github.io/portfolio/ar.html](https://shiko139.github.io/portfolio/ar.html)

---

## Key Features

- **Unified GitHub-Aligned Design System:** Obsidian Dark default + Crisp Light toggle persisted via `localStorage` and `<meta name="color-scheme">` (with FOUC prevention).
- **Accessible Motion & Controls:** Lightweight interactive neural-network hero canvas with a visible Pause/Play Motion control and `prefers-reduced-motion` support.
- **Filterable 5-Domain Portfolio:** 10 sanitized & public projects across *AI & Agentic*, *Enterprise ERP*, *Industrial AI*, *Conversational AI*, and *Data Science*, each with a native light-dismiss `<dialog>` architecture modal.
- **Optimized Media Delivery:** Previously embedded base64 gallery images were extracted into standalone assets, shrinking HTML payloads from ~675 KB to ~25 KB.
- **Bilingual RTL/LTR Symmetry:** Single shared CSS stylesheet (logical properties) and vanilla ES6+ JavaScript engine serving both `en.html` and `ar.html`.

---

## Repository Structure

```text
portfolio/
├── index.html               # Bilingual gateway (respects saved preference & browser language)
├── en.html                  # English portfolio (LTR)
├── ar.html                  # Arabic portfolio (RTL)
├── assets/
│   ├── css/main.css         # Shared dark/light & RTL/LTR stylesheet
│   ├── js/app.js            # Interactive engine (theme, canvas, filters, dialogs, lightbox)
│   └── media/
│       ├── avatar.png       # Optimized circular hero avatar (800×800)
│       └── work-2..4.jpg    # Extracted RevoKlinik showcase captures
├── demo.mp4 / poster.jpg    # PetRetain 4-minute walkthrough demo
├── photo.jpg                # Conference portrait
├── work-1.jpg / work-5.jpg  # RevoKlinik showcase captures
├── v2/ – v5/                # Archived layout iterations
└── README.md
```

---

## Local Preview

```bash
git clone https://github.com/shiko139/portfolio.git
cd portfolio
python -m http.server 8000
```

Open `http://localhost:8000` in your browser. No build step or npm dependencies are required.

---

## Privacy & License Note

- All demos and gallery captures use synthetic/dummy data only; proprietary source code and client records are strictly excluded.
- No open-source license is currently applied. All rights reserved by the author unless explicitly licensed.
