# Completed VQA experiments and LOW/HIGH rollout

Status: complete. The experiments and production rollout ran on 2026-09-28. Detailed narrative
checkpoints remain in Git at `81625da4c9df9909a1e213c917597fa833466823`, under the original
`docs/plan/vqa-*.md` paths. Current semantic reviews and evaluation research are tracked in the
[remaining-work index](../plan/README.md).

## Controlled-input pilots

Three independent pilots evaluated the same 17 previously failed CCSS images with identical
pixels, prompts, ontology statements and response schema. No model received earlier verdicts,
and no experimental response was copied into the production cache.

| Evaluator | Fully defendable passes | Passes with uncertainty | Failures |
| --- | ---: | ---: | ---: |
| Flash 3.5 / HIGH | 10 | 0 | 7 |
| Pro 3.1 Preview / HIGH | 9 | 1 | 7 |
| Flash 3.8 / HIGH | 15 | 2 | 0 |

Flash 3.8 agreed most often with the reviewed examples. The trials sampled previous failures
only, with one observation per image and no known-invalid controls; these results do not
measure general accuracy or false acceptance.

Exact inputs, original judgments, raw responses, hashes, usage and timings are preserved in:

- [Flash 3.5 trial](vqa-flash-high-pilot.json)
- [Pro comparison](vqa-pro-high-pilot.json)
- [Flash 3.8 trial](vqa-flash38-high-pilot.json)

## Implemented evaluation policy

Fresh production evaluations use Flash 3.8 with LOW thinking. A semantic failure receives one
independent HIGH evaluation of the same request; the complete HIGH judgment becomes final.
Uncertain labels retain their existing passing policy and remain visible in reports.

Both stages retain request identity, model settings, available usage and timing. LOW is persisted
before HIGH so interrupted reviews resume. Completed HIGH failures remain cached until an explicit
retry or force. Transport and malformed-response errors remain separate from semantic rejection.
Historical single-stage records retain their original provenance.

Default concurrency is three samples. `--retry-failed` preserves passing coverage;
`--force` requests fresh evaluations for the selected scope. Strict audit checks stage consistency
without calling the model. Current operational details live in
[DOCS.md](../../DOCS.md#srcscriptsvalidate-datasetts).

## Rollout verification

Implementation commit `675ffc6` and cache commit `f456d4d` completed the rollout:

- All 17 previous failures passed fresh LOW evaluations, with 145 defendable label judgments
  and no HIGH request needed. Unit tests covered escalation, interruption/resume and failures.
- Strict audit passed all 1,968 images, with no missing, stale or failing records.
- All images, metadata, sample identities and 1,951 earlier passing records were preserved;
  the eight historical uncertain passes were retained under the existing policy.
- The full coverage gate passed 3,576 tests in 550 files; repository checks passed. The new
  review module had full statement, branch, function and line coverage.

The [machine-readable rollout](vqa-two-stage-evaluation.json) retains the before/after judgments
and request provenance. These counts describe the September checkpoint, not the current dataset.

## Review disposition

The equal-addend `Formalization` and redundant-caption candidates were subsequently addressed
by the [equation-task corrections](content-corrections.md#equation-corrections).
The two parity annotation questions remain semantic review candidates, not established defects.
Evaluator accuracy requires a separately reviewed valid/defective control set. Both follow-ups
are tracked in the current plan; they do not reopen the completed evaluator implementation.
