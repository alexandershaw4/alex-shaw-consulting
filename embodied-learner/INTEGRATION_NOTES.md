# Embodied learner v0.7 integration

This folder contains the validated static build of the 76-cell hybrid HH/active-inference demonstration. The simulation, inference, physical mechanics, JavaScript bundles and bundled styles are copied unchanged. Only the built HTML was adapted for the consulting-site branding, a return link and a short introduction.

Open `embodied-learner/` through a web server or GitHub Pages; loading `index.html` directly from the filesystem is not supported by JavaScript modules. Asset, data and report links are relative, so the demonstration also works beneath a GitHub Pages project prefix.

The sensory code, circuit connections, decoders, numerical Bayesian/EFE planner and support/rhythmic control are supplied components. Learning adapts movement predictions and action choices within those components. The linked reports distinguish current CNS checks from earlier walking and resource evidence.

The previous six-motor-neuron forager remains at `../HH_AI_animal/`.
