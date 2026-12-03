# Ke (Wade) Yang — Academic Homepage

Buildless HTML, CSS, and JavaScript site published at https://wade-yyk.github.io/About-me/.

## Pages

- `index.html`: short overview and three visual project links.
- `timmies.html`: dedicated cup-detection project page and private-dataset notice.
- `work.html`: project directory, short explanations, optional method notes, and links to the four SYDE 671 report websites.
- `about.html`: education, grades, work history, and contact.
- `graphics.html`: the OpenGL animation demo. The video appears only here.

## Updating

Edit the English copy in HTML and its Chinese version in `data-zh` attributes. Chinese name: 杨恪. `script.js` handles the language buttons and keeps the choice while moving between pages in the same tab. New tabs start in English.

Styles are in `styles.css`. The PDF is `assets/Ke_Yang_CV.pdf`; preserve its latest approved contents. Thumbnail sources are recorded in `assets/thumbs/README.md`. The video is `assets/opengl-animation.mp4`.

Preview with a static server, for example `python -m http.server 8765`. GitHub Pages serves the root of `main`; `.nojekyll` is intentional. Keep relative local paths so subpath hosting works.

Education records appear on Home and Background. The official Waterloo logo and provenance are in `assets/waterloo-logo.png` and `assets/waterloo-logo-source.txt`. Home project cards link directly to project pages.

The project catalog uses a sticky left navigation on wide screens and stacked group links on phones. Footer Email buttons copy the address, with a bilingual confirmation and a manual-copy fallback.
