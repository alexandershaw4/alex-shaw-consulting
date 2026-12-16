# Bracken Town · Discovery

GitHub Pages builds the default town in a staging directory. The checked-in
`brackentown/index.html` contains the original town and its shared artwork.
`brackentown/naturalist.html` is the input to the Discovery build. The build
checks its Git blob hash and each integration point before publishing.

To reproduce the release from the repository root with Python 3 and Node 20
or newer, use a temporary directory so the inputs stay intact.

```sh
stage=$(mktemp -d)
cp -R brackentown "$stage/"
cd "$stage/brackentown"
mv index.html classic.html
python3 discovery/build.py
node discovery/check.cjs
node discovery/trust.cjs
python3 -m http.server 8080 --bind 127.0.0.1
```

Open <http://127.0.0.1:8080/> and choose **World model → Compare**.
The two day controls simulate every action and leave the town paused.
Qwen is optional under **Mind + LLM**. Keep the clock running for new
proposals. The model runs in the browser and the first download is about 398 MB.

## How to trace a decision

- `review.js` builds simpler variants of compound hypotheses. It replays
  complete histories and plans visits where predictions differ. The adoption
  criteria require new observations. A separate audit scores the original
  and reduced forecasts on up to 24 subsequent visits before each update.
- `reliability.js` scores the first eight prospective predictions per original
  hypothesis against the local baseline. It groups the scores by source and
  task and makes a bounded adjustment to the prior odds of future proposals.
- `panel.js` displays the comparisons and source scores. Each support curve
  compares one hypothesis with the baseline. The curves need not sum to one.
- `save.js` copies an existing Naturalist life on first use in the same
  browser and origin. The earlier save stays intact. New visitors start on
  Day 1. The previous edition at `previous.html` uses a separate save.

The automated checks use synthetic lives. For a manual check, advance ten
days, reload the page and confirm the date and comparison history persist.
Use **Settings → Export data** to save a record for analysis. Loading a record
in the world model opens a read-only replay.
