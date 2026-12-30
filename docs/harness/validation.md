# Validation, audits and reports

Visual QA, the strict cache audit, the image byte audit, the churn, split and coverage
reports, and single-sample replay. Load this before changing or debugging
`validate:dataset`, an audit or a report.

The annotation gate shares selection inspection with the standards checks. Before VQA it
evaluates the selected pairs and their stored rows once against the compiled dependency policy.
Union merge uses the same assessments for every source snapshot. The standalone audit keeps
the full per-subject evidence and grouped findings. Its policy hash combines the evaluator's
policy identity with pinned ontology provenance. [Annotation audit](checks.md#srcscriptsaudit-label-dependenciests)

## `src/scripts/validate-dataset.ts`

### Shared samples

Validation resolves one [active snapshot](generation.md#selecting-and-recovering-a-snapshot).
Live QA checks that pin before dispatch and under the writer lock when checkpointing a review,
saving the cache or publishing the report. Provider calls run outside the lock. A changed pin
requires a new run, including in report-only mode. The offline audit rechecks the pin before
reporting success.

Given a required [shared snapshot](generation.md#shared-evidence), the [offline audit](../../src/lib/evidence-pool.ts) verifies the complete physical pool and recomputes logical associations against current targets. Each spec can reference samples hosted entirely by another owner. The [QA resolver](../../src/lib/evidence-qa.ts) uses each physical sample's key, bytes, label definitions, checklist and review policy. It keeps original owner cache namespaces. New physical permutations use `cache/vqa-validation/dataset-shared/`. Retired audited keys remain accounted for in the historical inventory. They cannot satisfy an active request by themselves.

The [validation runner](../../src/lib/evidence-validation.ts) keeps offline audit and live validation separate. The audit checks the full inventory without API calls. Live validation resolves the requested standard and optional module scope to physical samples. It recomputes every QA input and schedules at most one evaluation per owner, generator and review key, including forced runs. A new association by itself incurs no review. A standard with zero locally drawn samples can still have complete evidence.

`--report-only` changes the exit status for QA findings. It never switches a live command to offline mode. Use `audit:dataset:report` for offline diagnostics. A stale input, broken binding, invalid annotation or changed pin still fails. Live reports reopen the saved owner judgments, count every selected sample and identify incomplete requests. Their retest commands use the requested consumer and physical sample key.

An association for just one mode still keeps the paired exercise available for review. Only the associated mode counts toward that consumer's coverage. A failed or incomplete review blocks archival. Resolve it while the original sample is active. The shared audit checks historical keys and unused consumer namespaces for unexplained records, including after a rollback. Use the matching source and cache revision for each restored pin.

The [sample replay command](../../src/scripts/test-sample.ts) accepts a physical key or an unambiguous current target alias with `--spec`. It rechecks the consumer receipt and pin before returning the physical recipe. Use `--no-render --no-validate` to inspect it offline. Shared replay is read-only. `test:target` can still make a fresh draw for an unpublished target. Neither debugging path adds evidence or QA credit.

Ontology label text uses `edugraph-ts`'s `involvementStatement` helper. Each prompt retains the
exact label identifier and supplies a readable involvement statement with the definition and
optional supporting comment. Comments are appended directly (`commentPrefix: ''`) because they
can explain boundaries as well as give examples. The complete statement participates in the
VQA context hash. Label, definition or comment changes can invalidate judgments
without changing image identity. Refresh the shared plan with
`generate:dataset -- --spec=<module> --rebuild-graph` before VQA.

*   **Execution**: live mode: `npm run validate:dataset -- --spec=<spec_module> [--generator=X] [--view=Y] [--rebuild-graph] [--force|--retry-failed] [--concurrency=<positive_integer>] [--log-prompts] [--report-only] [--report=<path>]`; strict audit: `npm run audit:dataset -- --spec=<spec_module>`; the same audit as a diagnostic whose findings do not change the exit code: `npm run audit:dataset:report -- --spec=<spec_module>`
*   **Dataset selection.** Select a standard with `--spec=<module>`. Image audits and coverage reports also accept `--spec=union` and inspect the materialized public files. Validation, split and churn commands need the operational sample identities.
*   **Function**: An automated Visual QA pipeline. Normal mode uses the Gemini API via `src/lib/vqa-evaluator.ts` to analyze canonical Q/A image pairs against exactly two visual contracts: the central view checklist and the selected leaf view's required checklist. The evaluator role is authored in `src/validation/vqa/system-instruction.md`; response-schema and pass/fail semantics live in `src/lib/vqa-policy.ts`. The user content contains only the mode, ontology labels, a generic `## View-specific checklist` heading with the heading-free leaf criteria, and the global checklist under its own H2. Validation runs against the selected standard. Normal mode rejects native renderer identities so a Windows or host-specific render cannot enter the committed cache.
*   **Shared freshness.** The active manifest must reproduce the current planner's complete bindings. Every physical pair passes the split, byte and strict annotation checks. Training-only work must be completed before validation. Only current review keys qualify.
*   **Splits**: **Both `train` and `validation` are validated.** Validation images ship in the released dataset and are subject to the same checklists, so exempting them would let unchecked images reach consumers. Images are located by reading the split back out of the `sample_key` (`SPLIT_DIRS` in `src/lib/generation.ts`) — `file_name` is relative to its split root and does not encode the split, so **the same tuple's train and validation images share a filename**; every human-facing path is qualified with its split. The report breaks results down per split.
*   **Caching.** Each pinned physical sample records a key derived from the image digest, system instruction, applicable checklists and sorted ontology label definitions. The resolver recomputes that key before accepting a verdict from `cache/vqa-validation/dataset-<owner>/<module>.jsonl`. A linked consumer can own zero reviews. Audit checks the expected active and historical references. The store cleanup command never removes reviews.
*   **Review identity.** Checklist hashing and submitted text normalize CRLF to LF. Other whitespace, lone carriage returns and wording are preserved with the existing outer prompt trimming. This normalization applies to file reads and prepared checklist contents. The system instruction has its own hash. Model, response schema, pass/fail implementation and request handling are outside the authored key. Stored verdicts must pass the current policy. `--force` requests new judgments for selected samples even when their keys are unchanged. Cache entries record the component hashes and replay identity for diagnosis.
*   **Two-stage evaluation**: Fresh evaluations use `gemini-3.8-flash` with explicit `thinkingLevel: LOW`. A semantic failure under the existing pass policy triggers exactly one independent `HIGH` request, the maximum supported thinking level. Both requests use identical pixels, prompts, and schema; HIGH receives no previous verdict. Its complete evaluation becomes the final decision, even if it rejects different checks. Uncertain labels continue to pass and remain visible in reports. No output-token cap or numerical thinking budget is imposed. Each cache record's optional `review` stores the LOW/HIGH judgments, requested model and thinking levels, served model version, available usage, timing, and a hash binding the exact request inputs/settings. Historical cache records are accepted without invented stage provenance. Strict audit rejects inconsistent stage histories or effective verdicts.
*   **Retry and recovery**: `--retry-failed` starts a fresh LOW/HIGH sequence for completed failed cache records, reuses passing records, and also evaluates missing records. LOW failures are appended to the cache before HIGH starts. Normal runs resume unfinished HIGH reviews only when their exact request hash still matches; changed inputs/settings start at LOW. Completed HIGH failures remain cached until an explicit retry or force. API and malformed-response errors are separate from semantic rejection, preserve any successful stage, and do not stop other samples. The SDK is bounded to three transport attempts per request and a four-minute timeout; these transport retries do not create extra semantic review stages. At the end, cache files are normalized and errors are included in the report and exit status. After an interruption, rerun without `--force` to retain completed work. `--force` starts fresh for every selected sample.
*   **Request concurrency**: Live validation uses up to three concurrent samples by default, with each sample's LOW and HIGH requests sequential. `--concurrency=<positive_integer>` lowers or raises that bound to fit provider rate limits. `--log-prompts` always uses one sample at a time so the diagnostic output stays readable. Neither setting affects cache keys or evaluator behavior.
*   **Prompt diagnostics**: `--log-prompts` prints the system instruction, user prompt, and image path immediately before every live request. The flag does not affect cache keys or evaluator behavior.
*   **Gate semantics**: Normal validation updates cache records and reports; it exits non-zero for failing or uncached selected samples. Strict `--audit` is full-dataset-only, read-only, and never calls Gemini: it requires both splits, canonical renderer identities, exact metadata/image correspondence, and an exact set of passing cache keys. Missing, failing, stale, duplicate, malformed, orphaned, or obsolete-module records fail the audit. `--report-only` is the explicit diagnostic escape hatch.
*   **Report paths**: Every normal validation writes a new immutable report under `temp/validation-reports/dataset-<spec>/`. Names contain an ISO timestamp and the scope, such as `<timestamp>__full.md` or `<timestamp>__generator=<generator-id>__view=<view-id>.md`. Reports survive dataset regeneration because they are outside transactional `out/`; the command prints the exact path. `--report=<path>` remains an explicit override. Strict audit writes no report.
*   **Pruning**: Normal validation auto-prunes stale entries and obsolete module files only when the run covers the whole dataset. A run narrowed by `--generator`/`--view`, or one against a dataset generated with `--training-only`, skips pruning and says so. Strict audit never prunes; stale state is a release-blocking finding.

## `src/scripts/audit-dataset-images.ts`
*   **Execution**: `npm run audit:images -- --spec=<spec_module|union>`
*   **Function**: Runs the image byte audit independently of VQA, without API calls or cache changes. A standard verifies physical bytes through its pinned selection. The merged union uses its compact public metadata and materialized PNGs. Every duplicate group is reported with its annotations. Conflicts, split leakage, unreadable files, malformed metadata, and empty datasets exit non-zero. The same checks run automatically in strict `audit:dataset` and `merge:dataset`, covering both source-standard and final release artifacts.

## `src/scripts/report-cache-churn.ts`
*   **Execution**: `npm run report:churn -- --spec=<spec_module> [--ref=<git-ref>]`

The [churn report](../../src/lib/evidence-reports.ts) looks up each referenced sample in its physical owner's cache at the Git revision (default `HEAD`). If another sample received the same judgment, the exact review key can identify it. The report distinguishes changes in attempts, seeds and rendering. It cannot infer removed consumer links from an older cache alone. Compare with the pre-change revision after generation.

## `src/scripts/report-splits.ts`
*   **Execution**: `npm run report:splits -- --spec=<spec_module>`

The [split report](../../src/lib/split-integrity-check.ts) checks the selected standard's references for cross-split content leakage and within-split task redundancy. Both fail the command. Validation allocations use pinned physical identities. The report lists every unrealized path with its consumer ID, physical owner, generator and view. Missing validation coverage is advisory. Run `npm run check -- --require-evidence` to check physical integrity across the pool. The compact union lacks the required operational identities.

## `src/scripts/generate-coverage-report.ts`
*   **Execution**: `npm run report:coverage -- --spec=<spec_module|union>`

The report counts labels and label combinations once per referenced sample. Results go to `out/reports/dataset-<spec>/coverage-report.md` under a pin guard. Use `--spec=union` for the public files in `out/dataset/` and the corresponding `out/dataset/coverage-report.md`.

## `src/scripts/test-sample.ts`
*   **Execution**: `npm run test:sample -- --sample="<sample_key>" --spec=<spec_module> [--no-render] [--no-validate]`
*   **Function**: Replays one exact sample draw from its identity, renders it natively to `out/retest/` (requires `npm run dev`), and compares the image hash against the committed VQA cache. Native replays never update the cache: perform cache-producing VQA by generating the relevant scope canonically and running `validate:dataset`. Pass `--no-validate` to suppress the live-validation check entirely, or `--no-render` to skip image rendering.
