# Ke (Wade) Yang — Academic Homepage

Buildless HTML, CSS, and JavaScript site published at https://wade-yyk.github.io/About-me/.

## Pages

- `index.html`: short overview and three visual project links.
- `timmies.html`: dedicated cup-detection method and results page.
- `work.html`: project directory with short explanations and links to the nine project reference pages.
- `about.html`: education, grades, work history, and contact.
- `graphics.html`: the OpenGL animation's implementation details. Its recorded video is also shown on `project-opengl.html`.

## Updating

Edit the English copy in HTML and its Chinese version in `data-zh` attributes. Chinese name: 杨恪. `script.js` handles the language buttons and keeps the choice while moving between pages in the same tab. New tabs start in English.

Styles are in `styles.css`. The PDF is `assets/Ke_Yang_CV.pdf`; preserve its latest approved contents. Thumbnail sources are recorded in `assets/thumbs/README.md`. The video is `assets/opengl-animation.mp4`.

Preview with a static server, for example `python -m http.server 8765`. GitHub Pages serves the root of `main`; `.nojekyll` is intentional. Keep relative local paths so subpath hosting works.

Education records appear on Home and Background. The official Waterloo logo and provenance are in `assets/waterloo-logo.png` and `assets/waterloo-logo-source.txt`. Home project cards link directly to project pages.

The project catalog uses a sticky left navigation on wide screens and stacked group links on phones. Footer Email buttons copy the address, with a bilingual confirmation and a manual-copy fallback.


## Project reference pages

The nine `project-*.html` pages are reached through project previews, titles, and View project links. They are absent from the main navigation. Each page explains the work, its use, and possible applications, then links to the original report/code or existing detailed page at the bottom.

`project-reference.css` controls the shared layout. `project-demos.js` and `project-demos.css` provide automatic method illustrations and video controls, with pause, reduced-motion and off-screen behavior. Explanatory animations are labelled separately from actual project outputs. They do not run the trained models in the browser.

Panorama and colour alignment demos use actual assignment before/after image pairs with an automatic and draggable divider. Cup detection shows four recorded outputs from two scenes, with the detector stages labelled.

UniSyn, SkillGuard, and the character-consistent chatbot have text-only project pages, without demo elements or animation scripts.

`navigation.css` styles the compact global header and the grouped project sidebar. `project-previews.js` and `project-previews.css` animate six existing catalog previews using recorded project assets. They pause when off-screen or hidden and honour reduced-motion settings; a single page-level control pauses the previews. Media links continue to open the corresponding reference pages.
