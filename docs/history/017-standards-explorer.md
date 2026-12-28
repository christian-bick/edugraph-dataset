# Scaling the standards explorer

December 28, 2026

## Before

The explorer rebuilt the entire sample lookup each time it checked a competency
permutation. A single broad search rebuilt it thousands of times. Selecting one
standard also triggered work across the list. At startup, the browser loaded
ontology and validation code used to produce the asset index.

## After

The explorer builds one lookup per immutable index and shares it across results.
Only the rows whose selection changes need to update. A browser reader handles
sample matching while the producer retains release validation. Standards can
appear before sample evidence arrives, and a failed sample request leaves the
list usable.

The responsive React interface keeps results and details side by side on wide
screens. On smaller screens, returning from details restores the reader’s place
and keyboard focus.

## Important decisions

In local browser tests, the median time for a broad search fell from 7.9 seconds
to 64 milliseconds. Rendering the full list met the 100 millisecond target, so
the explorer kept ordinary scrolling. Live startup still depends on network latency.

Local refreshes can reuse coverage when only the asset index publication time
changes. Changes to labels or sample references still invalidate the cache.

[Measurements and reproduction steps](https://github.com/christian-bick/edugraph-dataset/blob/509d2f61f71a90589fe5d673281240b5303a0ed9/docs/plan/standards-explorer.md)
