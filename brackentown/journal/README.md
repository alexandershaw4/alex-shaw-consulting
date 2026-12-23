# Moss’s Journal

This read-only companion to the shared Brackentown run has no access to personal Moss saves. It runs as a static site from the brackentown/journal directory. All assets are local.

## Replay provenance

The source for the model is alexandershaw4/alex-shaw-consulting, revision 8e66e4104233f8a59b967ba222840fb6bf0ae124. The public build's discovery/build.py checks the bundle against Git blob 02b070d41117a50d9fbfff8c381ba5ee48552af8. The two headless model sections are extracted from the staged discovery bundle using the exact cuts and applyHobbies transformation in brackentown/live/build.cjs. The result, public clock and timeline instantiation form model.js. No world renderer, page controls or personal state are included. The model starts on 16 December 2026 at 11:50 UTC, seed 0xa1ec2026, with the hobby transition after tick 293310. The scene on the cover is the project owner's harbour illustration. Spot illustrations are editorial artwork.

record.js observes additions to the bounded log at every tick, tracking activity completions, art, ideas and preference-led choices. logs.json and checkpoint.json belong to the same tick. refresh.js advances them together in a browser worker. The last successful local checkpoint is stored with the log using IndexedDB. Regenerate both JSON files together and replace the browser cache namespace on a source revision. Keep the public project's transition procedure if it changes again.

## Verification

The complete state from an observed replay was compared with the public build's uninterrupted clock advance. A JSON round-trip and resume was also compared with the uninterrupted state. All seven session and preference counts were checked against the model. The Day 179 print, Days 252 and 253 surfing choices and every daily activity filter were checked against the recorded observations. The journal does not claim comparison with the private archive.
