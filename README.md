# Alexander Shaw independent portfolio

The featured project is the embodied learner v0.7: a 3D articulated animal with 76 Hodgkin–Huxley cells, a supplied body/control scaffold and an explicit active-inference planner. The live static demonstration is in `embodied-learner/`; the previous six-motor-neuron forager remains in `HH_AI_animal/`.

## Update the existing website

1. Copy the contents of this folder into the root of the existing consulting-site repository, merging the folders. Keep existing pages and repository history. Do not upload the containing ZIP as a single website file.
2. Include the complete `embodied-learner/` folder and the new homepage video/poster in `assets/`. The built JavaScript and its accompanying assets must stay together.
3. Commit and push the changes through the usual repository workflow. The existing GitHub Pages workflow is retained; no additional build is required.

The new page is `embodied-learner/` relative to the website root, with canonical address https://alexshaw.consulting/embodied-learner/. Push the website update first, wait for the existing Pages deployment to finish and open that live page before publishing a LinkedIn post or sharing its new link. All loading paths are relative, so a GitHub Pages repository prefix also works.

For a local check, run `python3 -m http.server 8000` from this folder and visit http://localhost:8000/. Use a web server rather than opening module-based pages directly as local files.

See `UPDATE_NOTES.md` for the scope of the update and pre-existing missing references. This package does not publish or deploy the website.
