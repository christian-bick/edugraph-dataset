# Planned label variants

2026-09-24

## Before

Type-compatible generators and views could still choose incompatible schema defaults. A
unit-step line plot, for example, could receive fractional measurements when the target omitted
number kind. Matching accepted the pair, but generation independently completed its choices.

## After

Matching retained jointly valid label selections as a generation plan. Resolution, sampling,
rendering, retries and replay used that same admitted space. An omitted number kind could be
completed with integers for the unit-step plot; an explicit fraction request remained incompatible.

## Important decisions

The implementation merged in `56fe94f4`. Pure spec predicates operated on the original target
and selected generator/view labels, without inspecting generated data or another module's
parameter names. Original requests remained separate from completed choices, so a fallback
could not masquerade as an explicit request.

Plans preserved correlations between alternatives and persisted the actual selection and view
random-state continuation. Sampling still chose within each existing sample slot instead of
creating a sample for every variant. Plan identity included imported specification helpers and
ontology dependencies; renderer-only changes remained separate.

The integration follow-up (`bee0e096`) repaired numeric feasibility and corrected target-asset
associations. Equivalent shape tasks could share an existing artifact only when its actual
configuration satisfied both targets. Coverage reports began counting those associations and
also exposing routes with no artifacts.

## Follow-up

Broader held-out content and allocation policy are deferred to the
[coverage plan](../plan/held-out-coverage.md), starting with diagnosis of the existing gaps.

## Learnings

Compatibility must survive the handover from matching to generation. More retries cannot
create unseen mathematics when an implemented domain is already exhausted, and a new drawing
of the same content does not supply independent evaluation evidence.
