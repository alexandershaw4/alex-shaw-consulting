# Shared Moss

The public town uses a fixed starting state and UTC clock. Day 1 starts at 07:30 town time on 16 December 2026 at 11:50 UTC. One 50 ms simulation step elapses per 2/3 second of real time. After 40 minutes, 3,600 steps have run and one town day has elapsed. The engine and optional language model for personal lives stay available through personal.html.

## Building

The Pages workflow prepares the existing Discovery edition first. Run `node live/build.cjs /path/to/cache` from that staged brackentown directory, with the staged homepage one directory above. It checks a split run against an uninterrupted run and emits index.html, personal.html and shared-v1.json. The cache argument is optional. An empty cache replays from the same seed and start time. A cache contains only the public simulation. Browser saves are never inputs.

Each push, manual build and scheduled daily run publishes a checkpoint. Even if a run is delayed, browsers simulate every step since the previous checkpoint. The viewer uses the HTTP Date header and elapsed monotonic time, resynchronising on return and every 15 minutes while visible. Network delay and rendering speed can put observers a few steps apart. The display marks a failed refresh as offline. The camera and history scrubber are local. There is no shared command API and no Qwen sampling in the public run.

## Maintaining continuity

Keep the seed, epoch, timestep and engine fixed for a given public life. Before changing its model, archive the last public checkpoint and test migration into a versioned checkpoint and cache namespace. The bounded in-memory chronicle supports inspection of recent decisions. It is not a permanent research archive.
