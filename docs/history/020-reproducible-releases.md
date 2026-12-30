# Reproducible releases from shared evidence

December 29–30, 2026 · [PR #33](https://github.com/christian-bick/edugraph-dataset/pull/33), [PR #34](https://github.com/christian-bick/edugraph-dataset/pull/34) and [PR #35](https://github.com/christian-bick/edugraph-dataset/pull/35)

## Before

Restoring an audited snapshot reproduced its files, but a fresh planner could
choose different physical owners. That changed seeds and validation assignments.
The review cache knew whether an image passed. It could not reconstruct how the
generator chose that image.

## After

The [first joint release](https://github.com/christian-bick/edugraph-dataset/releases/tag/v0.40.0-02)
published one dataset and asset index for CCSS and KMK. The standards graph
preserves the curriculum hierarchies even where no exercise exists. A release
manifest binds the graph to the release and source revision. The explorer can still
read earlier CCSS-only releases.

One preparation command now builds the release locally and in CI. It checks each
standard against the same audited snapshot and produces a receipt for both
upload trees. Verification detects changes before publication.

## Important decisions

A versioned draw lock records owners, allocation, retries, fallback solutions
and target associations. An empty checkout can reconstruct the pinned evidence
with the canonical renderer. A disposable PNG cache saves time. A cold build
and an incremental build with a real change established byte-for-byte agreement.

After exercising restore and rollback, the project retired the independent
stores and migration commands. Generation, replay, reports, QA and local Preview
use the same pin. Retention protects active writers and recovery points.
[Recovery procedures](../harness/generation.md#selecting-and-recovering-a-snapshot)
distinguish a missing store from an intentional clean rebuild.

## Working record

The [pre-archive plan](https://github.com/christian-bick/edugraph-dataset/tree/c092f2a25bc829fea8c320c180afacfa92f44fb3/docs/plan/iqb)
preserves the release comparisons, approval inventories and rollback evidence.
