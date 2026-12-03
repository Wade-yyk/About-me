Project demonstration assets

- `filter-apple.png`, `filter-orange.png`, `filter-blend.png`: actual source/result images from the user's SYDE 671 report. Original files: `https://wade-yyk.github.io/fourier_help_me/assets/images/part2/oraple_apple.png`, `oraple_orange.png`, and `oraple_color.png` in that same directory. These are recorded images; the animated wipe is explanatory.
- `reconstruction-points.json`: 5,000 real XYZ+RGB points sampled at evenly spaced indices from the 77,619 finite points in `https://wade-yyk.github.io/reconstuct_the_world/website/assets/q4-point-cloud.js`. Coordinates and matching colours remain paired. See `reconstruction-points-source.json` for source hash, bounds, and sampling details. Rotation changes the viewing angle only.
- The other image demonstrations reuse the project thumbnails described in `../thumbs/README.md`. The cup scan, panorama wipe, and colour-channel motion explain existing results; they do not run trained detection or reconstruction models.
- UniSyn, SkillGuard and Lunar diagrams use prepared examples. They do not synthesise audio, inspect packages, or generate chat replies live.

The reconstruction demonstration uses only the Assignment 4 plaster statue. Its view parameters match the original report renderer. Segmented stage rows and redundant labels inside the animated canvases have been removed.

Before/after image pairs and source records are in `comparison-sources.json`. The panorama comparison shows hard overwrite versus weighted blending on the same already aligned canvas. The colour comparison reuses the original 00458u assignment slider images. `cup-detection-slides.json` lists four real report outputs, while `cup-detection-sources.json` records their document media entries. Labels distinguish earlier and refined detector outputs.
