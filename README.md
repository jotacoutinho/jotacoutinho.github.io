# João Pedro (Jota) Coutinho — personal site

Live at https://jotacoutinho.github.io/ · plain HTML, CSS and JavaScript, built by a small Node script, hosted on GitHub Pages.

## Editing
All text (English and Portuguese) lives in `src/content.mjs`. After editing:

```
npm run build   # regenerates index.html, resume.json, llms.txt, sitemap.xml, robots.txt
npm start       # build + serve at http://localhost:4173
```

Commit the generated files: GitHub Pages serves the repository root as is.

## What's in it
- **Bilingual EN / PT**: both languages are rendered into the HTML; the visible one follows `?lang=`, the saved choice, then the device language.
- **For AI recruiters and crawlers**: semantic HTML, schema.org `Person` JSON-LD and microdata, `resume.json` (JSON Resume schema), `llms.txt`, hreflang and sitemap.
- **Accessibility (WCAG 2.2 AA)**: AA+ contrast, skip link, landmarks and heading order, 44px targets, visible focus, `prefers-reduced-motion` plus a manual motion toggle, forced-colors support, and no content hidden behind animation without JS.
- Résumé PDFs are in `files/`.

## License
MIT
