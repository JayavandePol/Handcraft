---
name: headroom
lead: data
for: SRE dashboard, uptime, status, reliability, error budget, SLO, observability, monitoring, DevOps, API dashboard, infrastructure, any dashboard about a promise kept over time
feel: sober, engineered, honest about risk
opens: the headline is the budget itself, 46% of the error budget left with 12 days to go, in a monospace on bare white beside a line that steps down each time something broke, with today, where it is heading and the even-spending line drawn in
shows: how much failure is still allowed this month, a slider that answers what one more outage today would cost, latency against its target by region and percentile, the slowest endpoints, and the incidents that spent the budget
build: css+js
motion: 0
depth: 0
---

# Headroom
**World.** White paper, black rules, one electric blue for the projection, the latency line and the chosen filter. The status colours appear only on the status badge, each with its own icon and words: on track, spend with care, budget gone.

**Type.** A wide monospace for headlines, numbers, times and endpoints, so the page reads like the tools its users live in; a plain grotesque for sentences, kept short.

**Parts worth taking.** A finding as the h1, computed from the data. A burn-down line with an even-spending reference and a dashed projection from today, all on one axis with zero marked as budget gone. A what-if slider that redraws the line, the h1 and the status at once. Incidents that light up their day on the chart. Charts that redraw at their real width, with label halos so lines never cut through text, and a crosshair with a tooltip on hover or tap.

**For another subject.** A data plan's gigabytes left, a project's hours left, a carbon budget, a team's on-call pages, a bakery's flour stock. Any allowance spent over a fixed period.

**Voice.** An engineer writing the postmortem. What broke, for how long, what changed.

**Never.** Green dots in a wall of uptime bars as the whole story. Traffic-light colour without words. Two y-axes. A red alarm palette when things are fine.
