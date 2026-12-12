---
name: runs
lead: data
for: machine learning experiment tracking, training dashboards, model evaluation, A/B test monitoring, any dashboard of many noisy curves where the decision is which to stop and which to keep
feel: dark, technical, calm and decisive
opens: a heavy headline that says how many runs have been getting worse and for how long, with one button to stop them; under it the validation loss of every run in grey with up to three in colour, a smoothing slider and a close-up switch, beside a list of runs that each say in words and an icon whether they are improving, finished or getting worse, with a stop button
shows: training against validation loss for each compared run, so the gap that means overfitting is visible; eight GPUs and the queue of runs waiting for them, which moves when a run is stopped; every run's settings in a table
build: css+js
motion: 0
depth: 0
---

# Runs
**World.** Near-black paper and slate cards, one light blue for actions. Runs are grey until you compare them; at most three get colour, in fixed slots validated for every pair on the dark surface. Amber warning icons only for runs getting worse, always with the words.

**Type.** A sturdy humanist sans for headings and text; a coding mono for run names, steps and loss values, so numbers line up.

**Parts worth taking.** Grey for all, colour for the few you compare, so six or sixty lines stay readable. A smoothing slider that keeps the raw line faintly behind. A detector that names the step where a curve turned, in the headline. A stop that frees resources and shows who gets them.

**For another subject.** Ad campaigns spending past their best day, sensor channels drifting, A/B variants, solar panels losing output. Anything with many noisy lines where some should be switched off.

**Voice.** A senior engineer reviewing runs. Steps, losses, what to stop and why.

**Never.** Eight rainbow lines with a legend. A dual axis for loss and accuracy. Smoothing so heavy it hides the turn. Auto-stopping without saying so.
