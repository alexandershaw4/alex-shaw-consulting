# Consulting website update — 8 December 2026

The homepage now leads to the embodied learner v0.7, a 3D articulated animal with 76 Hodgkin–Huxley cells. Sensory, spinal and central populations contribute to body-state estimates and motor control alongside numerical Bayesian learning and expected-free-energy planning.

## Included changes

- Added the complete validated static demonstration at `embodied-learner/`, including its bundled JavaScript/styles, data, model explanations and measured results.
- Adapted the demonstration's built HTML for Alexander Shaw Consulting, a return link and a short introduction. JavaScript, bundled styles, physical dynamics and inference code are unchanged from the validated build.
- Updated the homepage hero and featured project to use the new demonstration, walking video and poster. The consulting services, contact details and other selected work remain in place.
- Kept the previous six-motor-neuron forager unchanged at `HH_AI_animal/`, with a clear previous-demonstration link on the homepage and new demo.
- Corrected the homepage portrait reference to the portrait already included at `consulting/alex_shaw.jpg`.
- Extracted two missing legacy world-model posters from the actual world-model video supplied in this website copy. No legacy simulation code was changed.
- Added `.nojekyll` and short update instructions in `README.md`. The existing Pages workflow is unchanged.

The new route is `embodied-learner/` relative to the current website root. Its canonical address is https://alexshaw.consulting/embodied-learner/, which will become available only after the user pushes the update and the existing hosting workflow publishes it. This package does not deploy or publish the website.

## Recorded walking video

The new MP4 is a 35 s, 1280 × 720 recording at 4× playback, with a matching poster. Its frames and spike inset come from the actual v0.7 simulation, not an animated substitute. Recording provenance and checks are in [VIDEO_RECORDING.json](embodied-learner/VIDEO_RECORDING.json).

## Scientific scope

The sensory transduction, circuit connections, decoders, support controller and rhythmic movement basis are supplied. Learning changes movement predictions and action choices within this architecture. The demonstration does not claim a gait learned from scratch or a complete HH implementation of the Bayesian planner. Current CNS checks and earlier walking/resource evidence are linked and labelled separately.

## Existing legacy asset dependencies

These files were absent from the supplied website tree before this update:

- `active-inference-world-models/assets/habitat-make-tea-multiview.mp4`
- `active_inference_world_model_lab/app.js`

The unchanged `.github/workflows/pages.yml` restores both from the original repository's historical upload when publishing. Those pre-existing pages therefore still depend on the existing repository history. The new embodied learner is complete and uses its own relative bundled assets. Its local links do not depend on that restoration step.

Upload or copy the contents of this folder into the existing repository root, merge the folders, then commit and push through the usual workflow. Keep the existing repository history and the `HH_AI_animal/` folder. No new source build is required.
