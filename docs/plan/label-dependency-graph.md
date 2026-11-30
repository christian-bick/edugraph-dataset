# Local label dependency graph

Status: implemented as annotation-only validation. The repository contains one small graph,
a pure ontology-aware evaluator, and a shared strict gate and audit. Payload and rendering
changes are outside ordinary annotation repairs. The separately proposed
[measurement split](#proposed-measurement-generatorview-split-2026-10-29) is a separately
approved structural decision batch; it does not expand the graph's role.

The approved [configuration-inference extension](#configuration-inference-checkpoints-2026-10-29)
adds a narrowly scoped fallback for additional annotations. Its output inventory never supplies
matching capabilities; representation completeness remains separate.

The separately agreed [canonical range initiative](canonical-range-labeling.md), started
2026-10-31, now reviews target-band expansion and mathematical range guarantees. Historical
range exclusions below remain accurate for these completed checkpoints; the current range
presence check stays report-only. The approved
[Q13 algebra exclusion](canonical-range-labeling.md#q13-algebra-range-exclusion), 2026-11-04,
additionally forbids range annotations in algebra and variable-role contexts. Its qualifier
and the unchanged sign/zero boundary are documented in
[label architecture](../label-architecture.md).

## Canonical acceptance and browser import repair (2026-10-30)

The user authorized canonical regeneration and VQA after ontology integration commit
`7102a782`. The preserved starting snapshot is `cada54596eb7b8fd3dc3dd293c5576d9ec8d6fa0f952134a356e1b462058f4c2`:
2,808 images, all byte hashes verified, with 2,502 non-range missing assessments and four
annotation conflicts under the current graph. Baseline images, rows, manifest and cache
digests are recorded under `temp/canonical-acceptance-2026-10-30/`.

The first canonical `--rebuild-graph` reconstructs 1,013 targets and 365 compatible pairs,
then stops in browser preflight. View specs importing shared resolvers transitively import
`utils` → `inferred-labels` → `spec-ownership` → server-only `content-identity`, which
accesses `node:crypto`. The previous build and server-side tests did not prove browser
execution. No replacement dataset was published and no Gemini requests were made.

The repair extracts the unchanged pure `schemaResolutionKey` into its own browser-safe
module. Shared resolvers import it directly; `utils` imports and re-exports the same function
for existing server callers. Inference validation and ownership checks remain on their
existing server path. Matching capabilities, configuration values, random continuation,
targets, graph policy and mathematical/rendering code are unchanged. Authored source/replay
identities refresh normally because the import closure changes.

Focused resolver, inference, ownership, static-resolution and value-key regressions pass
**138 tests across eight files**. The extracted helper has **100%** statement, branch,
function and line coverage. Types and documentation checks pass. Browser regressions cover
all 341 production view specs and construct real resolver choices with Node crypto made
unavailable. Canonical preflight additionally verifies the actual renderer entry paths
before generation resumes. Current dataset acceptance still requires regenerated
annotation checks, live VQA, strict cache/image checks, split/churn review and union rebuild.
The Area allowlist, algebra cutoff and range-policy exclusion remain unchanged.

### Initial regenerated snapshot and equation-witness projection

After browser repair commit `5fa29653`, canonical preflight passes all 336 matched views.
The complete coverage gate passes **7,293 tests in 900 files**, with every generator above
its statement/branch thresholds. Canonical regeneration publishes
`e74e297db4401e9153a16273cd553488b5d6f01e92de1927c24c7ebd51bf4429`: **2,918 images**,
2,416 train and 502 validation, in 508 shards. Every current target (1,013) and matched
tuple (1,222) has stored training evidence. Split leakage and configured-task redundancy
are zero; 54 validation allocation gaps remain warnings under the existing policy.

The strict dependency audit passes all 2,918 samples: **zero non-range omissions or
conflicts**, compared with 2,502 omissions and four conflicts in the preserved baseline.
The 1,680 raw remaining assessments are all excluded range diagnostics (618 source
selections plus 1,062 stored-sample assessments). No range-policy work is undertaken.
Every PNG verifies. All old/new replay receipts reproduce the unchanged seed formula;
22 different winning attempts change their draw seeds as expected, with no seed drift
for the same identity and attempt.

The byte audit additionally finds an execution-image conflict: two zero-dividend quotient
solutions have identical pixels, but only one owns `Area.Equation`. Their mathematical
payloads differ by an existing `equationWitness`, which the execution projection ignored.
Following IMPL-V11, the local repair displays that canonical group-count/length equality
with meaningful quantity roles and units. Question Mode blanks the quotient's factor;
Solution Mode completes it inside the existing answer styling. No labels, declarations,
targets, sampling or mathematical payloads change. Other quotient task projections and
non-equation execution remain unchanged. Focused projection/consumer tests pass **63 tests
across six files**, plus types and whitespace checks.

The second duplicate group has identical annotations and differs only in unused story
material. It remains a same-training-split warning under the existing byte-audit policy;
no incidental watermark or fingerprint-policy change is introduced to hide it. Gemini VQA
begins on the 330 unaffected arithmetic-pair samples while the fraction projection repair
is verified. The final full validation will reuse their current passing keys.

### First complete VQA pass and numeric-structure decision

**[EVALUATED; NOT YET ACCEPTED]** After equation projection commit `8e804c9c`, the affected
canonical run renders 50 images across six quotient views, reusing 507 shards and writing
one replacement shard. Snapshot `1d43f1eb247714bb0d6b5ee0bbf3ab55af09791abbf442a5cf72897d39bb2dbe`
retains 2,918 images. The byte audit has zero errors and the one documented same-annotation
warning; the strict dependency gate still has zero failures.

The first complete Gemini pass finishes **2,896 passing / 22 failing**, with zero uncached
samples or request errors and 92 independent HIGH reviews. The immutable report is
`temp/validation-reports/dataset-ccss/2026-10-30T20-33-38-885Z__full.md`.
Initial judgments are retained before repair/re-evaluation. Failures are triaged against
actual images, canonical replay and the ontology; a model verdict alone does not establish
a labeling defect. For example, the measurement plot's reported quarter-fraction mismatch
is an independently verified glyph-reading error: Pencil is 3¼ and Key is 3¾, with the
correct one mark at each of six distinct values.

**[IMPLEMENTED; RE-EVALUATED; ZERO-SCOPE REVIEW OPEN: D-NUMERIC-STRUCTURE]** Two numeric-expression classification
solutions claim zero only through an optional calculation that their task never requires.
One expression is `2 × (−3/2) − 2 × (−3/2) + 4`; classifying its marked term does not require
evaluating the hidden cancellation subtotal. These are numeric `ArithmeticExpression`
tasks, so the existing symbolic-algebra cutoff does not apply. Adding an evaluation task
merely to expose zero would change the competency and is not proposed.

The recommended local correction classifies numeric structural profiles from the quantities
actually supplied to that task, excluding unused evaluation totals/subtotals. Existing
negative-with-zero profile 4 merges into negative-without-zero profile 3 for five
non-quotient numeric relations. Their mathematical input frames remain supported; the
quotient relation and symbolic-algebra exclusion stay unchanged. Ordinary declarations and
profiles supply matching capabilities; no inference adapter or automatic completion is added.

An exhaustive analysis of 97,920 raw input paths and full-catalog probes preserves all
**1,013 targets / 1,222 matching tuples**. Six affected numeric targets request no sign/zero
label. Source assignments for this generator fall **36 to 31**: five unsupported joint
negative+zero alternatives disappear, while individual zero and negative capabilities
remain. Target labels/IDs, graph policy, Area allowlist and range exclusion remain unchanged.
Sampling, winning attempts and replay outcomes can change, which is why this batch awaits
the user's decision under the agreed execution protocol.

The alternative is a new cutoff for numeric structural classification/interpretation. It
also reaches the Grade-5 numerical-expression interpretation producer: a broad selector
affects seven targets, 23 source assignments and 18 stored samples. Removing that producer's
invariant absence claims globally would open eight source requirements on four other
choices. This is a wider policy/ownership change, not the recommended local correction.
Detailed counterfactuals are in `temp/canonical-acceptance-2026-10-30/numeric-structural-decision-note.md`.
The user approved the local correction and its sampling consequences during canonical
acceptance. Its four-file implementation passes **40 tests in three files**, including
the complete 97,920-path migration and the original cancellation expression. Every real
target and tuple is unchanged, with no pending/invalid annotation resolutions. All **512**
writer, quotient, symbolic, substitution and modeling control draws preserve payloads and
random continuation. Protected target/policy/inference file hashes are unchanged. Independent
review finds no actionable issue. Canonical generation and VQA must still accept the new
profiles; these source proofs do not claim empirical acceptance.

### Autonomous projection repairs after the first pass

**[IMPLEMENTED; RE-EVALUATED UNDER THE CURRENT POLICY]** A view-only checkpoint repairs the
independently supported presentation defects without changing specifications, targets,
labels, configuration, mathematical support or sampling:

- Counting and measurement comparison solutions retain the existing attribute/relation
  question, so the selected answer has an identifiable meaning in either mode.
- Arithmetic number lines use correctly sized arrowheads and a separate result-label band.
  The actual `15 + 1` failure and short, stationary and boundary jumps have geometry tests.
- Unit-square counting retains the same snake path in question and solution, with solution
  ordinals following that path. Singleton prompts no longer refer to nonexistent arrows.
- Array interpretation asks what the factors/product represent without supplying that
  interpretation in the question; the existing solution gains the required answer styling.
- Estimation explicitly requires the existing nearest-ten comparison of proposal and
  estimate. Decimal place comparison names the canonical place-unit counts. Place-value
  arithmetic explanation retains complete result counts, including an empty result place;
  its existing whole-tens exception is preserved. These are required-method projections,
  not a claim that every zero digit is a numerical zero.

The combined independent review passes **261 tests in 20 files** and finds no mode leak,
ownership violation or entropy change. Unchanged question markup and other shared-consumer
controls are recorded under `temp/canonical-acceptance-2026-10-30/`. These tests do not
establish acceptance of images that have not yet been regenerated.

Both independently verified judge reading errors pass a normal scoped failed-review retry
with unchanged source, image and annotations: the quarter-fraction line plot and the `0.4`
decimal number line. Their original failed judgments remain in the preserved first-pass
cache/report. No verdict is edited by hand and no evaluator instruction is weakened.

**[IMPLEMENTED; RE-EVALUATED UNDER THE CURRENT POLICY]** A second view-only checkpoint projects
the existing standard-algorithm evidence. Questions explicitly require the column method;
solutions show canonical multiplication, aligned-row addition and decimal addition/subtraction
calculations with place-unit roles. The genuine shifted zero in `88 × 94` appears as
`2 + 0 = 2`; `5 + 5 = 10` remains a positive result, without an invented zero operand.
Absent leading row positions and initialized carry-zero sentinels are excluded. A carry-only
final column is shown as `1 = 1`, and a single partial row has no redundant sum panel.

The previously settled decimal-multiplication shift-count contract is explicit in both
modes: the ones row starts with the canonical zero place shifts. This is the prescribed
mathematical alignment quantity, not a row index or a zero digit proxy. The existing grids,
canonical arithmetic traces, decimal placement, specifications, labels, sampling and targets
are unchanged. Focused tests pass **33 tests in six files**, including all five original
algorithm failures and boundary controls. Independent review, types and whitespace checks pass.

The time-interval projection also names the existing whole-hour reference as, for example,
`8:00 (0 minutes into the hour)` in both modes. It retains the same interval, normalized
equation, unknowns and clock geometry; `SingleStep` remains the original target claim.
Its **13 tests in four files** and type check pass. Neither repair introduces inference,
adapters, payload fields, policy changes or an unrelated evaluation subtask.

### Question unit counts and second canonical review

Snapshot `2ba340c7b8c1ed563eccfce48c79d4ef4fe88a7d4d6c47181927fe5d9d1a3d7a`
renders 218 affected images, reuses 481 shards and retains all 2,918 identities. There is no
seed, attempt, prepared-configuration, random-continuation or target-association change.
The six mathematical/label changes are confined to the approved numeric-profile migration;
the other 46 algebra rows retain their mathematics. Ninety-five PNGs change through the
reviewed projections and numeric draws; no unrelated renderer changes occur. All 1,013
targets and 1,222 tuples retain evidence, and all image hashes verify.

VQA reuses 2,823 current passing records and evaluates 95 changed records, finishing
**2,916 passing / two failing**, with no uncached samples or request errors. Both remaining
failures are algorithm questions. Their numerical-zero rejections overlook the prescribed
column quantities: zero hundredths in subtraction and `0 + 0 + 0 = 0` in multiplication.
The additional claim that multiplication carry boxes are shifted is disproved by the grid
and actual PNG: first-pass centers 462/506/550 correspond to thousands/hundreds/tens; the
ones center is 594 and has no carry box. No carry-layout repair or label removal is justified.

The narrow follow-up makes the existing required method's unit-count roles explicit in
both question and solution instructions. It adds no calculated answer, extra operation,
zero badge, payload field or classification hint. The original empty working and answers
remain withheld. The first full test run passes 905 suites and finds four outdated
whole-hour caption assertions in one suite; updating them preserves all its unknown,
equation and random-state checks. The combined focused suite now passes **38 tests in
seven files**. A final full coverage run and canonical VQA remain required.

### Decimal column-zero predicate correction

**[IMPLEMENTED; RE-EVALUATED; ZERO-SCOPE REVIEW OPEN: D-DECIMAL-COLUMN-ZERO]** A separate source bug contradicts
the settled numerical-zero rule. `12.5 + 18.5 = 31.0` currently claims zero solely because
the positive column sum `5 + 5 = 10` writes a zero digit. The supported seed-105 example
`3779.7 + 3825.5 = 7605.2` has the same defect. Conversely, `122.5 − 111.4 = 11.1` omits
the genuine hundreds-column calculation `1 − 1 = 0` because the result numeral is trimmed.

The minimal correction retains active operand/alignment zeros and exhausted pre-borrow
quantities, and tests actual working values/subtraction results on operand-active columns.
It excludes hidden carry sentinels, absent leading places and positive addition totals
merely writing zero. Existing profiles/schema, proposal sampler, mathematics and renderer
remain; no new inference, adapter, graph condition or target change is required.

Both profiles retain explicit positive-probability witnesses at every admitted cap. Full
matching stays at **1,013 targets / 1,222 tuples**, including the same two family routes.
The unchanged proposal support is repartitioned, preserving its union. Conditional
probabilities, seeded outcomes, continuation and replay identities can change in both
operations/profiles. A temporary counterfactual completes/replays all 6,000 stress draws;
972 differ from their old seeded draw. These finite checks supplement the support proof;
they are not exhaustive seed or distribution claims. The correction follows the already
agreed semantics. The user has approved its incidental resampling/replay consequences.
Concrete predicate and evidence: `temp/canonical-acceptance-2026-10-30/decimal-column-zero-proposal-note.md`.

The two-file implementation passes **40 tests in three files**, with **100%** statement,
branch, function and line coverage across its generator, specification and zero predicate.
Regressions retain the seed-105 mathematical frame in the corrected zero-free profile,
verify native replay and both profile witnesses at every cap, and distinguish actual
working/subtraction zeros from carry digits, padding and initialization sentinels. Types,
matching and whitespace checks pass; all ten protected target/policy/specification/proposal
generator hashes remain unchanged. The implementation changes the admission predicate only;
the approved resampling consequences will be checked on the next canonical snapshot.

### Persistent question-mode review: explicit given unit captions

**[LOCAL REPAIR COMPLETE; BROADER ZERO REVIEW DEFERRED: D-DECIMAL-QUESTION-UNITS]** The final refresh publishes
`527a18fa77957be99a1efc79695dbc036b456068fb966753da28af223f5a8353` with all 2,918 identities,
1,013 targets and 1,222 tuples intact. Six images change; exactly one mathematical draw
changes through the approved decimal predicate. Its positive tens sum `1 + 8 + 1 = 10`
writes a zero digit and correctly retains `NumbersWithoutZero`. Before/after receipts,
fingerprints and the ten protected control hashes verify.

Live VQA finishes **2,917 passing / one failing**, with no uncached samples or request
errors. The only failure is the question `660.005 − 0.092`, despite the required instruction
to record counts of place-value units. Independent canonical/image review confirms the
involved zero hundredths and zero subtrahend-unit counts. The judgment instead considers
only whole operands and the whole result. One normal, review-backed retry of the unchanged
image retains that failure. Both judgments are preserved; no further retry or manual pass
is proposed, and the standard is not yet claimed to have clean VQA acceptance.

The recommended local presentation alternative follows the already used decimal
place-comparison strategy: caption the **given operand cells** with their place-unit names.
The same givens would visibly communicate these counts:

| Given numeral | Hundreds | Tens | Ones | Tenths | Hundredths | Thousandths |
|---|---:|---:|---:|---:|---:|---:|
| `660.005` | 6 | 6 | 0 | 0 | 0 | 5 |
| `0.092` | — | — | 0 | 0 | 9 | 2 |

The implementation would put small unit captions directly beneath the existing aligned
operand cells in both modes, preserving all numeral forms and withholding every calculated
column/result in question mode. Unused leading places remain blank. It reuses the existing
canonical digits, active-cell selection and unit formatter; it derives no new mathematics.
Result digits do **not** gain zero-unit captions merely for writing a zero after a positive
sum. Questions/solutions acquire the same given-representation clarification; labels,
specifications, matching, targets, sampling and the Area/range policies remain unchanged.
Layout/PNG/cache identities change and need scoped generation, visual review and VQA.

The alternative is to retain the current mathematically supported question and document
the unresolved judge false negative. That does not edit or bypass the VQA gate; its one
failure would remain open. Repeated method-wording attempts have not resolved the judge's
interpretation, so this one presentation decision is returned for expert input under the
repository's instruction to ask after repeated unsuccessful attempts. All independent
validation and the final coverage run continue.

The strict offline cache audit confirms this same single failing record and no stale,
missing-key, malformed, duplicate or obsolete-module cache entries. Dataset/renderer
structure and image integrity have zero errors. The documented same-annotation image
duplicate remains one warning. `npm run check -- --spec=ccss`, strict dependency and
architecture audits, and split integrity pass; the 1,675 remaining dependency assessments
are exclusively the excluded range facet (613 source / 1,062 stored). The cache is saved
as an evaluated checkpoint, not as clean dataset acceptance. Two preliminary final coverage
attempts ended without completion reports and are not counted as passing. Their logs contain
no completed failure report; the separate durable run below supplies the accepted result.

**Scope clarification after image review:** the user expected zero/non-zero labeling to
be limited to integer contexts. The current implementation only applies its integer-only
qualification to operand-digit completeness (`LD-OPERANDS-02`); `LD-NUM-01` still assesses
zero for broader numeric contexts within the unchanged Area allowlist. The actual failing
exercise has nonintegral operands, and its generator declares decimal representation without
`IntegerNumbers`. Integer-valued column counts do not turn it into an integer arithmetic
context. Under the intended integer-only boundary, defending its zero label is the wrong
repair. Earlier discussion of a judge false negative describes the broader implemented
rule, not proof that this exercise belongs in the intended labeling scope.

The proposed cell captions were initially held for a zero-scope impact review, including
existing declarations, unnecessary zero profiles and explicit target requirements. The
user subsequently authorized the local repair and deferred the broader labeling-rule
review; its implementation is recorded below. No graph, target, declaration or sampling
change is part of that local authorization.

Independent full verification completes successfully on the committed production source:
**906 suites / 7,458 tests pass**, and every generator passes the repository coverage gate.
Aggregate generator coverage is **98.36% statements, 97.05% branches, 100% functions and
99.46% lines**. The hidden durable runner records test and coverage-check exit codes of
zero, with no runner error. Evidence: `full-coverage-durable.log` and
`full-coverage-durable-status.json` under the acceptance directory. This validates the
current implementation, not alignment with the newly clarified integer-only zero scope.

### Local given-unit caption repair (2026-10-30)

The user approved completing the local presentation repair before the broader rule review.
The shared decimal addition/subtraction renderer now captions the existing given operand
cells with their place-unit names in both modes. It reuses the canonical numeral digits,
the original-given eligibility check and the existing unit formatter. Unwritten fractional
places remain blank in Question; Solution captions only its already displayed alignment
zeros. Absent leading places, carries and calculated result digits acquire no captions.
The original numerals, arithmetic, learner action, unknowns and all answer withholding
remain intact (IMPL-V5, IMPL-V8, IMPL-V11).

This changes two view source/test files. No specification, generator, target, schema,
matching capability, inferred annotation, random draw or labeling-rule change is made.
The Area allowlist, algebra cutoff and range-policy exclusion remain unchanged. The
broader integer-only zero-scope review remains open and is not resolved by this repair.

Focused verification passes **66 tests in six files**, plus types and whitespace checks.
Independent review passes the 16 decimal-view tests and finds no mode, eligibility or
alignment issue. Controls cover the original disputed exercise, mixed precision, leading
padding, positive carry sums that merely write a zero digit, hidden-result independence,
the safe-integer boundary and fifteen-place fractional precision. The previous complete
coverage gate remains the baseline for unchanged generator/library code; this view-only
repair requires its own canonical image/VQA and snapshot-preservation checks. Evidence is
under `temp/local-decimal-unit-captions-2026-10-30/`.

The first canonical comparison preserves all 2,918 identities and all mathematical,
annotation, configuration, seed, replay, target and policy invariants; only the four
decimal addition/subtraction Question/Solution images change. Visual review finds that
44-pixel cells split ordinary unit names awkwardly, so a second local presentation
checkpoint widens ordinary columns to at most 64 pixels within the same total width
budget. At high precision, narrow columns show whole unit names diagonally in taller
caption rows. The focused 66 tests and types still pass. Independent native-browser
screenshots of the safe-integer and fifteen-place fractional boundaries verify full
labels, separation, viewport containment and question withholding in both modes.

VQA on unit names alone retains the same single question-mode zero finding. Its report
and original cache are preserved; no cached verdict is overridden. The final local
refinement therefore states each given quantity explicitly, for example `6 hundreds`,
`0 ones` and `0 hundredths`, with singular unit names for a count of one. Every caption
uses the same original digit or already displayed Solution alignment zero. The row is
named "Given counts"; it does not expose any arithmetic answer or calculated column.
Results and carries remain uncaptioned. The broader rule review is still deferred.

The preferred 64-pixel columns retain horizontal captions. Any narrower column uses
unbroken diagonal phrases in a 128-pixel band. Final focused verification passes **67
tests in six files**, plus types and independent review. Twelve native browser previews
cover both modes, safe-integer and precision extremes, the 60-pixel threshold and the
original disputed exercise. The longest caption is 99.79 pixels high within its 128-pixel
band; ordinary captions fit within 24 of the available 36 pixels. No collisions,
clipping, invented zero quantities or answer leakage are found. Canonical re-evaluation
of this explicit-count refinement is recorded below.

#### Local repair acceptance

Canonical snapshot `0033577ecaebb56f7ca184c92aa7d9587c76d1d54d0b68f26b64da750ec05084`,
from source commit `b27663f4`, renders eight shared-family images, reuses 507 shards and
replaces one shard. Exactly four decimal addition/subtraction PNGs change; the other
2,914 images are byte-identical to the pre-repair snapshot. All 2,918 sample identities,
labels, content/task fingerprints, seeds, attempts, prepared views, replay receipts,
resolved configurations, mathematical payloads and generator random continuations are
preserved. Exact coverage remains **1,013 targets / 1,222 tuples**. Generator, library,
validation, target and ontology hashes are unchanged, preserving the Area allowlist,
algebra cutoff and range exclusion.

The full live Gemini run reuses 2,914 current passing judgments and evaluates the four
changed images. It finishes **2,918 passing / zero failing**, with zero uncached samples,
pending reviews or request errors. The formerly failing question passes the existing
independent review process with its explicit given quantities. The evaluator, checklists,
ontology definitions and passing policy are unchanged; original failed judgments remain
in the earlier reports and saved cache evidence. The final report is
`temp/validation-reports/dataset-ccss/2026-10-30T22-19-28-813Z__full.md`. Its 26 uncertain
label judgments retain the pre-existing passing policy.

The strict offline cache audit passes exact coverage for all 2,918 images with no failing,
stale, missing-key, malformed, duplicate or obsolete-module records. Full repository checks,
split integrity and strict annotation dependencies pass. The 1,675 remaining dependency
assessments are the excluded range facet only; no range policy changes are made. Image
audits have zero errors and the one pre-existing same-annotation redundant-image warning.
Churn reports four render changes with no added/removed identities, changed attempts or
seed-scheme changes. The local union rebuild succeeds with **2,416 train / 502 validation
images**, and its image audit passes with the same warning. No release is published.

This closes the local presentation/VQA repair under the existing rules. It does not close
the deferred review of integer-only zero applicability, existing zero declarations/profiles
or target implications. Verification and comparison evidence is retained under
`temp/local-decimal-unit-captions-2026-10-30/`.

## Reasoning proposal domain repair (2026-10-30)

The user explicitly authorized closing `Q-REASONING` / `RB-A3-D3`: construct the mathematical
proposal in the generator's declared domain, select only feasible proposal classes without a
per-problem balance requirement, test boundaries and preserve matching/target coverage.
Implementation starts from `07ae4606`. Targets, the Area allowlist, algebra cutoff and range-policy
exclusion remain unchanged. This repairs the concrete values carrying existing numeric claims;
it does not add a dependency range policy or new inferred annotations.

### Mathematical contract and adoption

The old shared view helper generated proposals from its presentation seed and a guessed maximum
`10 * roundingPlace - 1`. For `23 + 32 + 45 = 100` in a 1..100 context it could propose 200.
An existing Grade-3 route also fails: generator seed 749 produces `10 × 10 × 10 = 1000`, while
view seed 1 proposes 2000. Independent replay reproduces a native current-route failure at
`3.OA.D.8-answer-reasonableness~68d068eb`, train/question instance 2066.

| Owner / actual consumer | Adopted contract | Verification |
|---|---|---|
| `arithmetic-word-problems-rounding` → `operations-word-problem-reasoning` | ArithmeticWordProblemRounding now requires inclusive positive-integer `numberDomain` and a canonical numeric `proposal` with proposed/rounded values. The payload carries no verdict, prompt or Ability choice. | All eight existing tuples/bindings, exact triple preservation where feasible, boundary and proposal-domain tests. |
| Shared `buildRounding` helper | Keeps constructing the same exact/rounded relation; its return type explicitly omits the new producer-owned evidence. Other mathematical families are unchanged. | Shared-helper control producers/consumers, fixed-seed payload/RNG and rendering checks. |
| Shared reasoning renderer/helper | Validates canonical exact, proposed and rounded quantities against their domain, evaluates rounded equality and renders the existing task. It never selects a replacement from the view seed. | Independent Question/Solution tests, stale/malformed evidence rejection and presentation-seed invariance. |

This follows the existing canonical evidence boundary (IMPL-G8 / IMPL-V8); no producer/view split,
schema capability, target guard or graph rule is introduced. The eight current reasoning routes
remain integer, positive and zero-free: four Grade-3 contexts have an upper bound of 1000 and four
Grade-4 contexts have an upper bound of 1,000,000. They have no operand-width claims or decimal
contexts. The number-domain upper bound retains the declared million capacity, independently of
the unchanged 999,999 cap on underlying arithmetic sampling.

### Feasible proposal selection

For a rounding place `P`, integers rounding to multiple `R` occupy `[R - P/2, R + P/2)`.
The producer intersects the union of buckets with rounded values inside the declared domain,
then excludes the exact answer. It samples uniformly among those remaining integers in constant
time. Class probabilities follow their feasible candidate counts; no seed-parity verdict, quota
or forced balance is used. The generator returns no instance only if the exact rounded relation
is out of domain or there is no distinct feasible proposal. It does not discard a valid underlying
problem merely because one verdict class is unavailable.

For the original 1..100 boundary, only proposals **50..99**, all rounding to 100, are feasible.
The thousand-boundary analogue supports **500..999**. A singleton containing only the exact answer
has no proposal; an answer 99 rounding to 100 is invalid when the context ends at 99. The inclusive
million boundary remains valid. Zero-rounded alternatives are excluded by the existing positive
number contract, not by inspecting zero digits.

Proposal probabilities and RNG continuation change: one generator draw replaces presentation-seed
selection. Uniform feasible values do **not** preserve verdict proportions; wide contexts with
small answers may yield overwhelmingly unreasonable proposals, while some boundary contexts admit
only reasonable ones. No verdict-class coverage or balance is claimed for a finite dataset batch.
The exact underlying arithmetic is retained whenever its evidence admits a valid proposal.

Focused verification covers the two original/native boundary regressions, every candidate/bin in
independent small-domain and million-boundary oracles, lower bounds, rounding ties, singleton and
empty support, invalid integer/sign/zero contexts, deterministic entropy use and canonical view
validation. The affected suite passes **74 tests across six files**. Full-catalog, artifact/replay,
coverage and foreign-workspace checks are recorded after the verification freeze below.
Evidence is under `temp/reasoning-domain-fix/`.

### Implementation checkpoint and matching/replay verification

**[IMPLEMENTED]** Canonical proposals are generated before rendering, and the shared view rejects
stale or inconsistent evidence rather than creating substitute mathematics. The existing task,
wording/layout and Ability conjunction remain; proposed values now follow the feasible-domain law.

Independent comparison preserves all **1,013 target records**, **1,222 tuples**, **1,621 choices**
and **1,222 semantic plans**, with every target covered. All 1,621 old semantic choice receipts
remain valid. Source-input hashes refresh for 1,111 plans because the canonical type/source closure
changes; this is cache provenance, not a lost match or changed semantic binding.

Across **264 affected native/forced draws**, configurations, labels and all exact/rounded base
arithmetic are unchanged. Each gains exactly one generator PRNG draw and new proposal evidence;
content/task fingerprints and Q/S markup refresh as intended. All **24 shared-helper sibling
routes / 216 native/forced control draws** preserve configurations, payloads, labels, RNG,
fingerprints and **432 Q/S markup hashes**.

Artifact lineage is checked separately from semantic receipt validity. The actual dataset-manifest
pair input identity changes (`75f584c7e7783d18` → `c36cbb882015a311`), including the new proposal
source dependency. Real `generateSampleByKey` rejects an old recorded source plan as stale, while
its semantic receipt works with the current source plan. No artificial schema field is added
solely to invalidate replay.

The fresh resolved source audit retains **zero non-range omissions/conflicts, incomplete
enumeration, pending/invalid inference or contract errors**. The Area allowlist, algebra cutoff,
annotation graph and range-policy files remain unchanged. Stored outputs are not rewritten by
these checks. Proofs: `independent-comparison.json`, `artifact-lineage.json` and
`independent-final-audit/` under the evidence directory.

### Acceptance and readiness

**[COMPLETE]** The reasoning content defect is resolved; `Q-REASONING` / `RB-A3-D3` no longer
blocks source readiness. The original hundred-boundary and existing thousand-boundary arithmetic
remain supported without manufacturing an impossible verdict class. No target, capability,
annotation policy or schema binding is removed or broadened.

- `npm run test:coverage`: **898 files / 7,281 tests pass**; generator statement/branch/function/
  line coverage **98.35% / 97.02% / 100% / 99.44%**, with every generator threshold passing.
  The affected rounding generator and new proposal sampler each have 100% coverage. The focused
  shared-helper coverage is 91.3% of lines; uncovered lines belong to other story branches.
- Build, types, label validation, generator/view specification checks, CCSS targets and documentation
  references pass. Documentation retains the same two external-link 404 warnings.
- Independent oracle verification checks **47,478 small-domain/boundary contexts** and **2,019,988
  candidate cells**, including the inclusive million edge. Exhaustiveness applies to those
  enumerated cases; the constant-time bucket derivation explains the general selection rule.
- **528 same-payload Q/S render checks** are invariant to view seed and consume no presentation
  RNG. Six stale/malformed payload probes reject. Six local screenshots were rendered with no
  browser errors; inspected Question/Solution images keep the verdict distinction and correct
  numeric evidence. The temporary preview server was stopped afterward.
- Observed verdicts among 264 affected draws are **two reasonable / 262 unreasonable**. This is
  measured sampling evidence, not a guarantee or target quota. The changed proportions are the
  disclosed consequence of uniform feasible values and the current wide numeric domains.
- All **187 pre-existing dirty changes** remain intact and unstaged; all seven target files and
  five graph/coverage policy files are byte-identical to baseline. **3,165 source/test/package
  files** stay frozen after verification. README/DOCS commit only their owned overview additions.

Implementation checkpoint: `ce8d6cb4`. Final evidence is under `temp/reasoning-domain-fix/`:
`full-coverage.log`, `helper-coverage/`, `independent-domain-proof.json`, `independent-comparison.json`,
`artifact-lineage.json`, `boundary-render-proof.json`, `preservation-final.json` and `visual/`.

**Next acceptance work:** canonical dataset regeneration, stored-label checks and independent
Question/Solution VQA. The existing stored/public outputs and Gemini caches have not been
refreshed by this fix. Their outstanding findings are not claimed closed by source verification;
source dependency closure and the separate reasoning-content prerequisite are now both satisfied.

## Approved final-seven migrations (2026-10-30)

The user explicitly approved both follow-up decisions: the exceptional rooted-length producer
and the coordinated common-part-model quantity contract/ownership migration. Their implementation
starts from `a414e585`, with seven non-range source requirements. The preceding Area allowlist,
algebra cutoff and range-policy exclusion are fixed. Targets and supported mathematical domains
are preserved; sampling/replay changes inherent in the approved profiles and new producer are
recorded separately from closure. No annotation adapter, inferred completion or graph change is
needed.

### Final source closure and acceptance

**[COMPLETE: source dependencies]** Both approved migrations are implemented and verified.
The fresh audit exhaustively checks **1,621 resolved source choices** and reports **zero non-range
omissions, zero conflicts, zero invalid contexts/contract errors, zero incomplete enumeration and
zero pending/invalid inference**. The remaining 65 inference selections are exhaustive; the former
scalar marking inference occurrence is replaced by the rooted producer's ordinary invariants.
No new inference mechanism or evaluator rule is introduced.

All **1,013 target records and labels are byte-identical** to `a414e585`, and all remain covered.
The **1,222 tuples** have no lost or added routes after mapping the single approved rooted producer
successor. General fraction choices grow 36 → 66, explaining the whole-catalog 1,591 → 1,621 count.
The original 34-requirement checkpoint is now **21 repairs + 13 policy retirements + zero open**;
this turn closes its last seven requirements through authored mathematical declarations.

All **1,554 old receipts for unchanged plans** remain valid; all **37 receipts for the 19 migrated
plans** reject stale replay. The extended shared type/source closure changes matching input
identities on 1,093 otherwise-identical plans, so matching caches refresh without changing those
plans' semantic hashes. The complete operand support and other facets' bindings are preserved.
Measured fraction sampling changes are disclosed: 572 of 576 native payloads and all 576 RNG
continuations change, with 292 operand-magnitude choices changing. All 642 native/forced new
fraction draws agree with their configured zero/positive claims. These sampled counts supplement
the exhaustive domain proof; they do not replace it.

Range-presence findings remain excluded and report-only. Their source count rises 588 → 618 solely
from the 30 additional fractional choices. The Area allowlist, algebra cutoff, evaluator/coverage
policy files and graph identity are unchanged (`b53a8a1dffc4d5b90f573447ba7d5f3287b8256c819e4e2f77f3caf076a3d2bb`).

Final checks:

- `npm run test:coverage`: **896 files / 7,240 tests pass**; generator statement/branch/function/
  line coverage **98.34% / 97.02% / 100% / 99.44%**; every generator threshold passes.
- The new operand sampler, group-profile resolver and shared positive-integer helper have **100%
  statement, branch, function and line coverage** in the supplementary 41-test coverage run.
- Build, types, labels, generator/view specifications, CCSS target validation and documentation
  references pass. The two existing external documentation 404 warnings remain unchanged.
- Independent preservation verifies all **187 pre-existing dirty changes** remain intact and
  unstaged. All seven target files and five policy files are byte-identical to baseline; all
  **3,162 frozen source/test/package files** are unchanged after verification. README/DOCS contain
  only the approved owned paragraph changes in their commits.

Implementation checkpoints: `906986d4` (rooted lengths) and `75702960` (fraction group profiles).
Evidence under `temp/final-seven-resolution/`: `global-verification.json`, `draw-preservation.json`,
`fraction-domain-proof.json`, `preservation-final.json`, `full-coverage.log`, `helper-coverage/`
and the fresh `independent-final-audit/` report. The temporary visual preview server was stopped after
the 28 local screenshots.

**Stored-dataset acceptance remains separate.** The unchanged 2,808-row snapshot still has 2,502
missing non-range assessments and four obsolete algebra claims. No dataset/public-union rewrite
or Gemini VQA was performed. Source dependency readiness is now achieved; the independently
recorded reasoning-view content defect (`Q-REASONING` / `RB-A3-D3`) remained a separate prerequisite
at this checkpoint. It is subsequently resolved by the reasoning repair above; these two earlier
approvals alone were not presented as resolving that content defect.

### Contract and consumer adoption matrix

| Mathematical owner / consumer | Canonical contract or adopted evidence | Verification |
|---|---|---|
| `whole-number-lengths` → `operations-number-line-representation` | Named rooted relation with origin 0, positive endpoint and unit 1. Generator owns WithZero; existing marking view keeps its task/ID. Reuse the writer's positive inclusive-integer sampler. Range capabilities must include the origin truthfully. | Exact old target successor, every 1..100 endpoint, same-value Q/S markup, sampler continuation, full matching diff. |
| `writing` → its remaining consumers | Existing scalar and place-value payloads unchanged; only the positive integer draw is factored into a shared helper. | Fixed-seed configurations, payloads, RNG and unaffected render comparisons. |
| `fraction-division-relations` → general execution, interpretation, inverse explanation, story creation, word problem and model construction | Same complete canonical division relation; new required `groupCountProfile: 'zero' \| 'positive'` selects zero or positive complete groups before generation. Full operand support retained across 11 legal conjunctions. | Exhaustive finite operand-domain partition, ordinary matching/annotation claims, schema compatibility and deterministic generation. |
| All six general fraction projections | Question requires reasoning with complete-group count and any fractional last group; Solution states that count. Remove view-owned zero claims from the four supplied-model leaves and construction. Omit unnecessary origin numerals for positive group counts; retain genuine zero witnesses. | Both modes, all profiles/witness/context cases, exact positive quotient with hidden zero remainder, scoped matching/replay tests. |
| Legacy quotient producer and five legacy quotient leaves | No mathematical, declaration or renderer changes. | Retain all legacy targets/routes/choices and same-value Q/S markup. |

A proper-fraction dividend divided by a positive integer can never reach one whole group;
its positive-group conjunction is unsupported. All other operand profiles admit both quantities.
Zero complete groups includes actual zero dividend/quotient and positive quotients below one.
An internal zero remainder alone is outside the assessed quantity domain. This is an ordinary
mathematical configuration contract, not a classifier over generated annotations.

### Checkpoint: rooted whole-number lengths

**[IMPLEMENTED]** `whole-number-lengths` now owns the complete rooted relation and its WithZero
invariant. The existing marking view accepts WholeNumberLengthProblem; its ID, question, target
labels and supported positive endpoints are preserved. Its scalar writer counterpart retains its
other consumers. Both producers reuse `number/whole-number-values.ts` for the same inclusive
positive-integer draw. The new producer exposes upper-bound capabilities true of origin and
endpoint, without claiming a positive lower bound for the zero-inclusive relation.

The only route migration is `2.MD.B.6-number-line-representation~5cfb1e4b`:
`writing` → `whole-number-lengths`, with `operations-number-line-representation` unchanged.
No extra route is admitted. The schema keeps the range and removes the old scalar notation/zero
selectors; the payload maps `number` to `endpoint` and explicitly supplies origin 0 and unit 1.
New producer/sample/content/replay identities refresh as approved.

All **19 remaining writer routes / 627 native and forced probes** preserve configuration,
mathematics and RNG. **33 migrated same-old-seed probes** preserve endpoint and continuation.
All **202 marking Q/S renders for endpoints 0..100** are byte-identical; production retains its
uniform 1..100 endpoint domain. The shared one-draw law agrees across 1,024 seeds, and helper
tests verify every 1..100 draw bin. **11 focused files / 62 tests** and typecheck pass. This closes
the one rooted marking requirement. Evidence: `temp/final-seven-resolution/rooted-preservation.json`
and `rooted-catalog.json`.

### Checkpoint: common-part model quantity profiles and owner migration

**[IMPLEMENTED]** All six general division tasks consistently assess complete-group count and
any fractional last group. Question requires that reasoning; Solution explicitly states the
complete-group count. The four supplied-model leaves and construction no longer own zero claims.
The existing producer owns the ordinary matching-capable zero/positive group profile; the word
leaf participates in the same contract. Its mathematical payload type and every target remain
unchanged. Legacy quotient producers, declarations and rendering are unchanged.

The six original operand-role/magnitude profiles now have **11 feasible conjunctions**. A proper
fraction divided by an integer admits only zero complete groups. The finite sampler preserves
all **4,396 original expressed operand pairs** in disjoint zero/positive classes, and every pair
has a reachable positive-width draw cell. Weights preserve the original operand probabilities
conditional on the selected magnitude/group class. The default mixture across new classes,
seeded operands and RNG continuation intentionally change as approved; no balancing policy is
introduced. Frozen candidate tables do not escape into mutable payloads.

All genuine zero dividends are included in the zero-group class. Positive `1/2 ÷ 3/2 = 1/3` also
has zero complete groups, while an exact positive quotient can have an internal zero remainder
without an assessed zero quantity. Both are tested across every task and mode. Positive-group
projections omit unnecessary zero scale markers; the common numerical coordinates and proportional
bars remain coherent. No label is derived from a generated payload: the configured profile
constrains generation, and the view projects the canonical mathematical group count.

The existing **18 general routes** retain their exact targets and grow from **36 to 66 choices**,
closing all six word requirements. This includes the 30 prior supplied/construction choices; it
is the explicitly approved family migration, rather than a rollback hidden in a local word fix.
All 4,396-pair support/probability/reachability assertions are exhaustive; rendered probes are
supplementary. The enlarged consumer matrices retain every context/witness branch. Scoped
30-second limits replace default five-second limits only where the exhaustive matrices need
more time; no assertions are weakened. Focused generator tests pass (30), as do all 21 shared
renderer/leaf tests and 19 split/integration tests.

Local visual verification renders **28 Question/Solution screenshots** covering positive dividend
with zero groups, actual zero dividend, positive exact/fractional quotients, construction and
the rooted endpoint boundaries. No browser errors occur; inspected examples retain clear models,
required count evidence, necessary word-problem prose and withheld Question answers. These are
development checks, not a claim of canonical dataset/VQA acceptance. Evidence:
`temp/final-seven-resolution/fraction-domain-proof.json`, `global-verification.json`,
`draw-preservation.json` and `visual/`.

## Remaining-batch implementation (2026-10-30)

Historical checkpoint at `a414e585`; its seven open requirements and two pending decisions are
resolved by the approved final-seven implementation above.

The user authorized the settled strategies below. Implementation starts from `bac52e15`, with
34 non-range source requirements and all 1,013 targets covered. Checkpoints distinguish additive
repairs, policy retirements and target-label migrations. Stored outputs are not accepted until
ordinary regeneration, annotation checks and independent Question/Solution VQA have completed.
The Arithmetic / IntuitiveMathematics / FormalMathematics Area allowlist and range-policy
exclusion remain unchanged; no adapters or automatic completion are introduced.

### Consolidated result and remaining work

The fresh resolved-annotation source audit has **seven open non-range requirements**, with no
source conflicts, invalid contexts, row/contract errors, incomplete enumeration or pending/invalid
inference. All 66 configuration-inference selections are exhaustively resolved. Raw pre-inference
selection declarations are not substituted for this resolved audit and potential outputs do not
count as emitted labels.

| Original requirements | Outcome | Count |
|---|---|---:|
| Whole-hour clock references | Declaration/method repairs | 6 |
| Zero-free arithmetic number lines | Declaration/reference repairs | 5 |
| Fraction-product word models | Declaration/method repairs | 3 |
| Structural algebra sign/zero completeness | Policy retirements, plus separate existing-claim cleanup | 13 |
| Explicit rooted length marking | Needs the exceptional producer decision below | 1 |
| General division word models | Needs the coordinated model/owner decision below | 6 |
| **Total** | **14 repaired + 13 retired + seven open** | **34** |

The approved fifth word-view split is implemented but does **not** count the remaining six zero
requirements as closed. **Two decision batches** remain; their implementation may need separate
engineering checkpoints. The unrelated previously recorded reasoning-view correctness defect
also remains outside these dependency counts.

All **1,013 targets** have supported routes after the two explicit algebra label/ID migrations.
Every original tuple has a mapped successor. There are **1,222 tuples / 1,591 choices**: nine new
bounded arithmetic routes add 14 choices and the writer's two label profiles collapse to one,
explaining the net change from 1,213 / 1,578. Source range findings are report-only and excluded;
their count changes from 589 to 588 solely because that duplicate writer choice collapses.
No range policy or bounds are redefined.

The unchanged stored snapshot still has **2,808 rows**, **2,502 missing non-range assessments**
and **four algebra cutoff conflicts**. Its 40 fewer missing assessments are policy retirements,
not regenerated repairs. Regeneration and independent Question/Solution VQA still await source
readiness and the separate reasoning-view content item. No dataset, public union or VQA cache
was refreshed by these checkpoints. Representation completeness remains separate.

Verification evidence is under `temp/remaining-resolution/`: `independent-final-audit/`,
`final-catalogue.json`, `product-and-catalog-proof.json`, the per-batch preservation reports and
`independent-policy-review.json`. The independent cutoff probe checks all 1,578 baseline choices,
152 forbidden-claim injections through 304 sample/selection gates, future descendants and an actual
generation rejection before retry/render/store. The remaining two decisions are pending explicit
user input, rather than hidden by label filtering or counted as deferred successes.

Final verification at the frozen implementation:

- `npm run test:coverage`: **890 files / 7,220 tests pass**; generator statement/branch/function/
  line coverage is **98.35% / 97.01% / 100% / 99.44%**, with every generator threshold passing.
  The first run exposed one stale no-SVG word-question expectation; its replacement verifies the
  approved unsolved-frame behavior, and the complete rerun passes.
- Additional focused coverage of the modified evaluator, strict gate and audit libraries:
  **98.72% statements / 97.72% branches / 98.41% functions / 99.4% lines**; strict gate coverage is
  100% across all four measures. Focused library tests pass (242).
- Build, types, label eligibility, generator/view specifications, CCSS target validation and
  documentation references pass. Documentation retains two existing external-link 404 warnings.
- Independent preservation verifies **all 187 pre-existing dirty paths** remain unstaged and
  intact, including foreign hunks in the three shared algebra files, Grade 6 and overview docs.
  All six other target files are byte-identical. **3,151 source/test/package files** remain
  unchanged since the verification freeze; only acceptance documentation is edited afterward.

Implementation checkpoints on `codex/label-dependency-audit`: `fc1dfa03` (clock), `4db6f7c5`
(algebra), `1e000ca9` (arithmetic lines), `5c84d4a9` (product stories), and `15c9fa93` (division
word-view split). Full acceptance evidence: `full-coverage-final.log`, `library-coverage/`,
`preservation-final.json` and `production-preservation-final.json` under the evidence directory.

### Checkpoint: six whole-hour clock requirements

**[IMPLEMENTED]** The two existing elapsed/interval story views declare NumbersWithZero because
their required whole-hour method assesses its zero-minute component. Question now explicitly
requires the same reference method already shown in Solution. No generator, mathematical schema,
sampling or target changes are needed.

Verification preserves exactly **six targets / six tuples / six choices**. Across **192 native
draws plus six forced bindings**, every configuration, payload, content/task fingerprint and PRNG
state is unchanged. All 198 Solution markup hashes are identical; Question markup changes only
for the required method. The annotation addition is NumbersWithZero. Five focused test files /
15 tests pass. This closes six source zero requirements without claiming stored-data acceptance.
Evidence: `temp/remaining-resolution/clock-preservation.json` and `clock-after.json`.

### Checkpoint: algebra classification cutoff and authored migration

**[IMPLEMENTED]** `LD-ALGEBRA-POLARITY-01` excludes the sign/zero facets when any individual Area
is within AlgebraicExpression, or within Algebra without Arithmetic ancestry. The graph's
`exclusions` suppress only those facets' completeness checks and reject their supplied labels,
even outside the existing completeness allowlist. Other facets, shared arithmetic-law contexts,
exponent scopes and range semantics remain unchanged. The pure evaluator never changes labels.

The authored algebra contracts now resolve without generic polarity claims. Numeric
ArithmeticExpression branches retain their matching-capable profiles. The symbolic quotient's
old zero-absence claim is removed. The writer's private mathematical sampler retains its original
50/50 division/nondivision mixture; removing its label profiles moves that draw inside generation,
so writer seeded payloads and continuation change and old replay identities must refresh.

Two explicit rational-equation target permutations remove only NumbersWithoutNegatives:

| Operation | Old suffix | Successor suffix |
|---|---|---|
| Addition | `0f9218a9` | `4386bac7` |
| Multiplication | `ad0abe2b` | `89a2fa61` |

Both competencies and their existing nonnegative mathematical domains, including zero, are
preserved. This is an explicit classifier-policy target migration, not lost coverage or a reason
to broaden the exercises. The 13 old omission requirements are **policy retirements**; removing
the seven previously emitted assertions across five choices is separate existing-claim cleanup.

Verification: 48 focused algebra tests and 242 evaluator/gate/audit tests pass. **1,408 fixed-seed
nonwriter probes** preserve configurations, mathematics and RNG; all 64 measured writer probes
change as disclosed. **256 same-value writer Q/S render comparisons** are identical. The four
stored algebra claims remain conflicts until ordinary regeneration; there is no export filter.
Evidence and own-only patches: `temp/remaining-resolution/algebra-preservation.json` and
`algebra-own-zero-context.patch`.

### Checkpoint: five zero-free arithmetic number-line choices

**[IMPLEMENTED]** The shared number-line component accepts an explicit zero-reference
presentation option. The arithmetic leaf derives it solely from canonical operands/result.
Zero-free operations omit the unnecessary zero tick and numeral; true zero operands/results
retain it. The mathematical coordinates, equal integer spacing and inclusive support through
100 are unchanged. The marking-from-zero leaf keeps its existing rooted projection.

The arithmetic generator's obsolete Numberline-specific neutral alias is removed: its existing
false zero choice now truthfully supplies NumbersWithoutZero. The view's corresponding absence
rejection and zero-origin compatibility veto are removed. No sampler or payload changes are made.
All original five choices preserve configuration, mathematics and exact PRNG continuation in
**160 forced and 64 native comparisons**. The **320 paired arithmetic renders** differ only by
the omitted zero reference and corresponding accessible description. All **202 marking renders**
for 0..100 in both modes are unchanged. Six focused files / 59 tests pass.

Existing target coverage is preserved. Truthful absence capability additionally admits **nine
bounded arithmetic routes / 14 choices**; their explicit upper bounds are 5, 10, 20 or 100.
The arithmetic leaf now has 11 routes / 19 choices. A synthetic unbounded-target admission hole
is recorded separately as existing view-domain hardening, outside these active gaps; no graph
range rules are changed. Evidence: `temp/remaining-resolution/arithmetic-preservation.json`.

### Checkpoint: three fraction-product word requirements

**[IMPLEMENTED]** Question explicitly requires the existing equal-parts bar model with a measured
number line. The necessary prose still supplies the factors; no completed answer diagram is
added to Question. Solution retains its proportional partitions while omitting the unnecessary
zero reference tick/numeral. Its other quantities are positive. Ordinary view invariants supply
Numberline, BarModel and NumbersWithoutZero; there is no mathematical profile or sampler change.

All four product-family tuples / seven choices remain. **135 paired draws**, including all seven
admitted bindings, preserve configurations, mathematics, fingerprints and RNG. The 67 word Q/S
pairs change only for the required method/zero reference; all 68 other product pairs keep both
markup hashes and annotations unchanged. Four focused files / 26 tests pass. Three source zero
requirements close, with no added/lost product routes. Evidence:
`temp/remaining-resolution/product-and-catalog-proof.json`.

### Checkpoint: approved general division word-view split

**[IMPLEMENTED]** The fifth general-only leaf, `fractions-general-division-word-problem`, accepts
FractionDivisionRelationProblem. The existing word ID accepts FractionQuotientProblem. Both reuse
their existing renderer bodies; the new general Question supplies an unsolved common-part frame
and requires that model method. Its quantities remain necessary prose and its quotient remains
unresolved. General Numberline and BarModel scopes are ordinary invariants. No zero claim is
invented: the six zero requirements remain until the owner migration decision below.

The **five legacy tuples / eight choices** and all six target records are preserved; **three
general tuples / six choices** have exact view successors. **256 native pairs plus all 14 admitted
bindings** preserve same-seed configurations, mathematics, fingerprints and RNG. All 168 legacy
Q/S pairs and 102 general Solution projections are byte-identical; 102 general Questions change
as intended. Native new-view seeds/cache identities change, and old general replay receipts
correctly reject the new view ID. Tests cover the narrow contracts, actual matching/replay,
required frame, prose necessity and withheld quotient. The adjacent older no-SVG test was updated
to this approved unsolved-frame contract. Evidence: `temp/remaining-resolution/division-preservation.json`.

### Two concrete follow-up decisions for the last seven requirements

**[APPROVED AND IMPLEMENTED: one rooted marking requirement]** The standard's length-from-zero task
cannot become zero-free without changing its competency. Selecting `writing.requireZero: true`
would instead collapse every endpoint to zero; adding view-owned zero would overlap the scalar
writer's existing ownership. Neither is a valid repair.

The smallest genuine producer proposal is `whole-number-lengths`, returning a named
`WholeNumberLengthProblem` such as `{kind: 'whole-number-length', origin: 0, endpoint: n, unit: 1}`.
Its ordinary invariants would include IntegerNumbers, Base10, NumbersWithoutNegatives,
NumbersWithZero and NumerationWithIntegers. A bounded endpoint choice preserves the existing
uniform 1..100 one-draw law; declare only range capabilities true of the complete rooted relation,
including its zero reference. Reuse the numerical sampler rather than duplicate it. The existing
`operations-number-line-representation` ID accepts this precise payload and renders the same task.
The exact target `2.MD.B.6-number-line-representation~5cfb1e4b` has a producer successor; no target
label or endpoint is removed. Same-value Q/S pixels must remain identical. A new generator ID
changes native sample keys, seeds and replay/cache identities. Verify the global matching diff,
full endpoint domain and sampler continuation before acceptance.

**Recorded question (subsequently approved):** approve this one exceptional mathematical producer boundary? The user's earlier
instruction, “Split like this should be rare and require confirmation”, applies; the superseded
two-producer default is not treated as authorization for this specific exception.

**[APPROVED AND IMPLEMENTED: six general division word requirements]** A duplicate word producer would
currently have the same mathematical model, so prefer reviewing one coordinated owner migration.
The existing `fraction-division-relations` already supplies all required mathematical data. Move
zero ownership from the four supplied-model views **and construction** (30 existing choices /
15 tuples) to ordinary generator profiles, then include the six word choices / three tuples.
Retain every target, operand-role/magnitude domain, legacy quotient route and supported operand
pair. Remove unnecessary zero origins consistently; retain genuine zero quantities. This changes
some existing annotations/rendering and configuration/replay identities, beyond the fifth-view
split. Conditional profile selection can also change sampling probabilities and continuation.

First settle the common model's quantity contract across all six general projections. A positive
`1/2 ÷ 3/2 = 1/3` has **zero complete groups**, explicitly printed by the existing execution,
interpretation and construction solutions. A dividend-only zero profile would be false there.
If the required common-part model assesses complete-group count in every projection, use finite
pre-generation profiles for **zero complete groups (`quotient < 1`)** and **positive complete
groups (`quotient >= 1`)**, including actual zero dividend/quotient in the first. Make that model
contract visible in Question and Solution; an internal zero remainder alone is insufficient.
The proper-fraction-by-integer domain has only the first outcome; the other five operand profiles
admit both. That yields 11 possible profile conjunctions per complete six-profile leaf, subject to
actual matching verification. Do not claim closure merely from adding these declarations.

**Recorded question (subsequently approved):** should the required model consistently assess complete-group count, and may this
coordinated family migration replace the existing view-owned zero declarations? If that model
contract is unwanted for inverse/story/word tasks, retain the six findings while reviewing a
genuinely distinct mathematical model boundary. No duplicate producer, new global ownership
exception, inferred completion or post-draw label classifier is authorized by this proposal.

Read-only contract/route evidence: `temp/remaining-resolution/numberline-and-fraction-ownership.md`.
Both decisions were explicitly approved and implemented in the final-seven checkpoints above.
Representation completeness and stored-dataset acceptance remain separate.

## Strategy refinement: conclusions and open design (2026-10-30)

Historical preimplementation decision record at `bac52e15`; the current implementation and
seven-requirement backlog are recorded above.

This section records the user's latest review and supersedes conflicting recommendations in the
historical decision sections below. It changes strategy only. Production labels, graph conditions,
targets, rendering, sampling and the current **34 findings (27 zero / seven sign)** are unchanged.
The outer Area allowlist and range-policy exclusion remain fixed.

Tags distinguish an agreed conclusion from implementation acceptance:

- **[CONCLUDED]** — the semantic direction or requested local split is agreed; implementation and
  verification may still be pending.
- **[OPEN]** — a precise applicability rule, task-contract exception or declaration-owner design
  still needs resolution. Routine engineering details do not require another semantic approval.
- **[SUPERSEDED]** — an earlier proposed strategy no longer represents the agreed direction.

| Topic / current findings | Conclusion tags | Remaining design work |
|---|---|---|
| Algebra / 13 existing omission findings, plus existing-label cleanup | **[CONCLUDED]** no generic sign/zero labels on algebraic examples | Implement and audit the context cutoff, migrate existing declarations and review the two explicit target-label conflicts. |
| Integer number lines / 6 | **[CONCLUDED]** avoid an unnecessary displayed zero; **[SUPERSEDED]** two new producers as the default remedy | Plan the five arithmetic choices using the existing data/component; resolve the one explicit length-from-zero task separately. |
| Fraction word problems / 9 | **[CONCLUDED]** Question requires Solution's particular model; **[CONCLUDED]** fifth general-division word leaf approved | Specify the actual model/reference behavior, complete zero-quantity partition and nonoverlapping label ownership. |
| Elapsed / interval time / 6 | **[CONCLUDED]** a whole-hour reference assesses zero minutes; **[SUPERSEDED]** the WithoutZero recommendation | Implement truthful WithZero declarations and consistent Question evidence for the required whole-hour method. |

### Algebra: a classification cutoff, not merely a completeness exemption

**[CONCLUDED]** The user wants the classifier never to receive generic sign/zero labels on
algebraic examples. Both presence and absence claims are excluded: NumbersWithNegatives,
NumbersWithoutNegatives, NumbersWithZero and NumbersWithoutZero, and any members of their
NumericSign/NumericZero families. This applies to existing truthful annotations too, including
the symbolic quotient's zero absence and explicit coefficient evidence. Numerical evaluation or
substitution within an algebraic task is not an exception. The mathematical values and exercises
can remain negative or zero; the classification labels follow the agreed contextual cutoff.

**[SUPERSEDED]** The earlier proposal only relaxed missing-facet checks and retained justified
algebraic polarity labels. The earlier conditional "if retained in scope" strategy no longer
applies to algebra. Do not add coefficient profiles solely to supply the
newly excluded annotations. Omission under this cutoff means out of scope, never WithoutZero or
WithoutNegatives.

The implementation needs both a completeness qualification and an explicit prohibition on
emitted algebraic sign/zero annotations. Merely skipping `LD-NUM-01` leaves the existing claims
in training data and does not meet this goal. Validate the cutoff independently of the existing
outer gate, since genuine algebra contexts can lie outside it. Keep the outer Area allowlist,
other numeric facets and range-policy exclusion unchanged. Apply the contract to authored
declarations/resolved annotations, both image modes and dataset splits, and final released labels;
do not hide an inconsistent source contract with an export-only filter or payload classifier.

The policy concerns these generic number-context families. PositiveExponent, NegativeExponent
and NumbersLargerZero are not members of either family in the pinned ontology and must not be
removed by name matching. Other role-specific scopes retain their existing semantics.

**[OPEN: engineering and migration review]** Use the complete resolved Area conjunction to
identify an algebraic task. FormalMathematics membership alone is too broad: ArithmeticExpression
and AlgebraicExpression are sibling mathematical-expression types, and a numerical expression
remains arithmetic. A literal Algebra-subtree ban is also too broad for the intended contextual
distinction: elementary CommutativeLaw, AssociativeLaw and DistributiveLaw have shared Arithmetic
and Algebra ancestry. A reviewed candidate is: at least one Area is within AlgebraicExpression,
or within Algebra without Arithmetic ancestry. A genuine EquationSolving/AlgebraicModeling/
NumericSubstitution Area still triggers the cutoff when Addition or Multiplication is present.
Shared concrete arithmetic-law descriptors alone do not. Keep this ontology boundary visible in
the migration review rather than classifying by generator names or curriculum chapter titles.

Read-only audit at `4a6546d3` reproduces all **1,013 targets / 1,213 tuples / 1,578 choices** and
the current source annotations. The contextual candidate covers **38 choices / 35 tuples / 35
targets**. **Five choices across four targets** currently carry excluded labels: the expression
writer's two profiles, the symbolic quotient and two rational-equation modeling choices. All
13 current algebra omission findings fall inside it, but retiring those checks and cleaning
existing claims are separate accounting steps, not 13 additive labeling repairs.

There are **two explicit target-contract conflicts**: the addition and multiplication permutations
of `6.EE.B.7-model-and-solve-rational-equations`, suffixes `0f9218a9` and `ad0abe2b`, currently request
NumbersWithoutNegatives. Those exact label sets cannot simultaneously remain unchanged and obey
the cutoff under the current emission/matching contract. Prepare a concrete target/declaration
migration that preserves the competencies, supported mathematical domain and target coverage;
record any required label/ID changes explicitly. Do not drop these competencies or quietly broaden
their mathematics to make a classifier-policy change easier.

The same contextual candidate covers **86 of 2,808 stored rows**; **four rows** carry the excluded
WithoutNegatives claim and correspond to those two targets. A naive Algebra-or-AlgebraicExpression
subtree cutoff instead affects **32 source choices, 11 explicit target label sets and 70 stored
rows**, including elementary numeric-law examples. The contextual boundary preserves those 66
arithmetic rows and their 90 sign/zero claims. Treat these counts as migration evidence, not as
an implemented ban or refreshed dataset. Stored/published outputs must pass the final cutoff
audit after the ordinary regeneration/validation readiness work.

Evidence is in `temp/algebra-label-cutoff/`: complete source/owner and explicit-target inventories,
contextual versus literal-subtree comparisons, and stored/public-union projections with their
freshness limitations. No source declarations, targets, evaluator, images or labels change in this
strategy checkpoint. The current audit therefore still reports 34 findings.

### Number lines: configurable reference display, with a rooted-task exception

**[CONCLUDED]** Number lines need not start at or display zero. When zero is absent from the
required mathematics, use a positive displayed window or omit the unnecessary zero reference in
the shared visual component. When a genuine operand, result, required intermediate quantity or
required reference is zero, preserve its evidence. Keep Question and Solution on the same declared
mathematical context; do not hide a result merely to manufacture WithoutZero.

For the **five arithmetic choices**, the existing zero-free generator branch already supplies
positive operands/results. A configurable component can consume their canonical values. Reconcile
the ordinary generator zero declarations and Numberline-specific neutral aliases with the view's
current WithoutZero rejection only after its reference display is consistent. This is a candidate
existing-module repair path, not another producer split or an annotation adapter. Preserve supported
mathematics, width choices and conditional sampling; verify any new target matches after the
truthful zero-free capability is restored. Rendering will change where the unnecessary origin was
previously shown.

One data-flow correction is needed in the implementation plan: views currently receive canonical
`problem.data` and their own `preparedView.config`, not the generator's private configuration.
Pass explicit presentation options from the view to the component using those mathematical facts
or a legitimate owning view configuration. Do not parse `problem.labels`, pass an arbitrary
generator-config object through the browser contract, or append annotations after inspecting a
draw. If required mathematical evidence is absent, review a small typed payload extension first.

**[OPEN]** The **one marking choice** is different: its prompt explicitly says "Mark ... as a
length from 0", its solution segment begins there, and canonical local `2.MD.B.6` explicitly
requires representing whole numbers as lengths from zero. Hiding the numeral alone leaves the
zero-based competency intact. Preserve this target/standard intent while resolving its display
and zero-ownership contract; do not silently turn it into a different marking task. The two-new-
producer proposal is **[SUPERSEDED]** as the default solution, not reintroduced as an assumed
approval for this exception.

### Word problems: required model agreed; zero remains quantity-dependent

**[CONCLUDED]** When Solution uses a particular model, Question must require that model, so its
competency can be judged independently. Retain the authored models and make their actual method
unambiguous; generic "use a visual model" does not identify a particular number line/partition model.
Preserve the need to read the story and solve the problem. If constructing/submitting a diagram
is added as a learner action, review its Ability and task identity; supplying an unsolved reference
need not add that action. No paired-image judge or mode-specific annotation mechanism is proposed.

**[CONCLUDED]** The fifth `fractions-general-division-word-problem` leaf is approved in principle,
retaining the existing word ID for quotient models. Preserve the three general tuple successors
and all eight legacy choices (five WithoutZero / three WithZero). This is a distinct approval
from the four completed supplied-model leaves; it no longer needs to be asked again.

The user's number-line conclusion applies here too: a required model does not automatically
require a zero origin. **[OPEN]** Establish every actual zero quantity in the model before choosing
label values. Four of the six general word choices can generate dividend zero: the two proper
FractionDividend choices and both IntegerDividend choices. A positive quotient below one can also
have zero complete groups if that group count is part of the required model. An internal digit
zero or an unnecessary reference tick remains insufficient evidence by itself.

The **three product choices** have positive canonical quantities. Specifying the intended model
and removing an unnecessary numerical zero reference offers a simpler ordinary WithoutZero path,
subject to checking all quantities that the retained model actually assesses. No product producer
split or mathematical sampling change is indicated by that route; Question/Solution rendering and
annotations change and matching must be checked.

The **six general division choices** still need a pre-generation declaration-owner design. The
fifth leaf alone does not partition their mixed zero/nonzero mathematics. Adding zero profiles to
the current producer would overlap the four completed general views' WithZero ownership; a view
cannot choose a mathematical profile. Review a narrow word-relation producer boundary or a
coordinated family ownership/reference-display migration if necessary. Neither is silently
approved by the fifth-view agreement. Do not reintroduce payload classification, cross-owner
inference or graph completion. The completed 24 repairs remain truthful while their zero origins
are displayed/required; any later family-wide simplification needs an explicit migration review.

### Clock references: zero minutes is an assessed numerical quantity

**[CONCLUDED]** A reference such as `9:00` involves its zero-minute component. The earlier proposal
to treat these six cases as WithoutZero is **[SUPERSEDED]**. Positive elapsed durations and equation
operands do not cancel an additional assessed zero quantity in their required time reference.
This follows the same numerical-value interpretation as minute-zero clock-reading tasks.

Plan ordinary WithZero declarations at the module owning the fixed whole-hour reference, with
current view invariants as the direct local candidate and an ownership check before adoption.
Require the intended whole-hour method in Question consistently with the demonstrated Solution
where necessary for independent competency judgement. Existing samplers/configurations can remain
unchanged; question wording, annotations and validation identities may change. Check newly admitted
zero-involving matches and preserve every existing target. No new zero selector or automatic
completion is needed for an invariant already guaranteed by this family.

### Follow-up order and accounting

Draft the concluded clock and arithmetic-reference-display batches independently of the algebra
scope review. Prepare the approved fifth word leaf alongside the required-model contract, keeping
the unresolved general-division quantity/ownership design visible. Review the rooted marking task
and the precise algebra qualifier as separate open items. Do not treat an approved direction as
proof that all associated findings are closed: only implemented declarations/policy and a fresh
audit can change the **34** baseline. Preserve target coverage, range exclusion, the Area allowlist,
and separate annotation repairs, policy retirements and structural migrations in the accounting.

## Approved fraction-division view split implementation (2026-10-30)

The user approved implementing the 24-case batch below on the existing branch. The migration
preserves targets, canonical producer data and sampling, the outer Area allowlist and the
range-policy exclusion. It uses the existing named payloads and rendering bodies; no dependency
policy, inferred annotations, adapters or automatic completion are introduced. Word-problem and
construction projections remain outside this split.

### Checkpoint 1: general execution

`fractions-division-execution` now accepts only `FractionQuotientProblem`, retaining its existing
BarModel capability and quotient rendering. The new `fractions-general-division-execution`
accepts only `FractionDivisionRelationProblem` and declares WithZero, Numberline and BarModel
alongside its existing task/numeral/base claims. Both wrappers validate their own payload before
calling the unchanged shared rendering body. The new leaf has its own minimal checklist and
module-directory entry; runtime rejection and static type matching enforce the same boundary.

The report-only audit reduces non-range source requirements **58 to 52: 45 zero and seven sign**.
There are no conflicts, invalid contexts, row/contract errors, incomplete enumeration or pending
inference. Existing target identities, the 1,213-tuple count and 1,578-choice count are preserved;
the three general execution routes have explicit new-view successors. New IDs change sample keys,
native seeds and replay/cache identities, while fixed-seed mathematical support and same-value
rendering remain the preservation criteria. Evidence is under `temp/fraction-division-split/`.

All 1,578 assignments retain their intended route or exact execution successor; all 16 legacy
tuples / 42 choices remain unchanged. Across 1,280 planned and 88 forced-binding comparisons,
fixed-seed configurations, mathematical payloads, random continuation, fingerprints and 2,736
Question/Solution SSR outputs are identical. Only three semantic plans and six variant identities
change. The central type-map edit refreshes 1,103 matching input-provenance identities; assignments
and semantic plans outside the three migrated routes remain unchanged. Ordinary dependency planning
will determine actual regeneration work at readiness. Old replay receipts reject the three migrated
routes, while all 37 control routes still accept them. Eleven focused tests, types, ownership,
labels, standards and documentation checks pass.

Checkpoint commit: `1b6a9c10`.

### Checkpoint 2: interpretation, inverse explanation and story creation

The other three `fractions-general-division-*` leaves now accept only the existing general
relation payload and declare the same evidenced WithZero, Numberline and BarModel invariants.
Their corresponding original IDs accept quotient payloads only. All four original specs and
checklists retain their legacy capabilities; the word-problem union and construction-only mapping
remain unchanged. No shared rendering body, mathematical helper, generator or sampler changes.

The real catalog and fresh audit reproduce the design proof: **12 general tuples / 24 choices**
have exact successors, with **1,013 targets / 1,213 tuples / 1,578 choices** overall and no unexpected
route. All **16 legacy tuples / 42 choices** survive unchanged, including **28 WithoutZero and
14 WithZero** choices. The second checkpoint closes another 18 requirements: **58 to 52 to 34**,
leaving **27 zero and seven sign** across **28 selections / 21 tuples / eight pairs / seven
producers**. All 24 original zero lineages close; no new non-range requirement or conflict appears.
Range findings remain 589; the graph, evaluator and exact policy identities are unchanged.

All 1,280 planned and 88 forced-binding fixed-seed comparisons preserve configurations, producer
random continuation, mathematical payloads, content/task fingerprints and **2,736 Question/Solution
SSR outputs**. Native sample identities deliberately change for the 12 migrated routes; all 384
native probe seeds/payloads change, while native paths outside those routes remain identical.
Receipt tests reject stale origins for all migrated routes and retain them for the 28 control
routes. No old receipt is silently relabeled or rerouted.

Twenty-two focused tests and types pass, including all four typed/runtime payload boundaries,
every operand profile and optional witness state, both modes, origin/bar evidence, real matching
and replay. Ownership, label and standards checks pass. Full coverage and final acceptance follow
in the third checkpoint. Stored data is untouched: **2,542 raw / 2,528 distinct** findings remain.
The other 34 source findings still require the four recorded decisions; their interpretation and
the separate reasoning-view correctness item are not changed or credited as repairs here.

Checkpoint commit: `e0e69a92`.

### Checkpoint 3: split acceptance and current backlog

Final acceptance verifies all **2,245 production source/package inputs** are byte-identical to
the second checkpoint's paired-render/RNG proof. A fresh full catalog comparison retains every
target, route, assignment and provenance record from that checkpoint. The verified release
ontology, authored graph, evaluator and policy identities are unchanged. The 2,736 exact paired
Question/Solution SSR comparisons therefore remain applicable without rerunning identical probes.
The production Vite build succeeds and emits all four new view HTML pages.

Final gates pass: **887 test files / 7,168 tests**, all generator coverage thresholds, types,
ownership/spec contracts, label eligibility, standards and documentation. Coverage is **98.34%
statements, 97.00% branches, 100% functions and 99.44% lines**. The final report-only audit is
byte-identical to the second checkpoint's report, with the same 34 source requirements, zero
conflicts or validation errors, and unchanged stored annotations/assessments.

Only the reviewed split implementation, tests, module/type mappings and documentation change.
All seven target files, all 15 dependency implementation files, every generator/helper and both
shared rendering bodies are preserved. All **187 pre-existing foreign changes** remain intact:
185 dirty files are byte-identical, and the original README/DOCS working content is recovered
exactly by removing each owned additive overview paragraph. Those paragraphs are staged separately
from the unrelated existing edits. No target, range policy or Area allowlist adjustment is hidden
in this migration.

The remaining **34 source requirements** are the previously recorded **13 structural algebra,
six number-line ownership, nine open fraction-word and six elapsed/interval-time** cases. There
is no policy retirement. Dataset generation, live VQA and stored-dataset acceptance still wait
for source readiness and the separately recorded content-correctness item. This split repairs
source annotations; it does not rewrite stored rows or infer labels from a generated payload.

Reproducible evidence is under `temp/fraction-division-split/`: immutable baseline, phase captures,
exact target-successor and all-choice comparisons, same-seed/native-seed and replay checks, audit
lineage reconciliation, production-freeze acceptance, preservation proofs, build and gate logs.

## Next batch after the five autonomous repairs (2026-10-30)

Baseline: `67155e9a`, ontology `0.32.0-pre.1.00409a39c911`. A fresh report-only audit is
byte-identical to the second checkpoint's final report: **58 non-range source requirements,
51 zero and seven sign, across 52 selections / 33 tuples / 12 producer-view pairs / seven
producers**. All 1,013 targets remain covered by 1,213 tuples and 1,578 choices. There are no
conflicts, invalid contexts, row/contract errors, incomplete enumeration or pending/invalid
inference. This is an analysis checkpoint: no labeling repair or policy retirement is implemented.

| Remaining work | Zero | Sign | Approval and next action |
|---|---:|---:|---|
| Four supplied general-division model projections | 24 | 0 | **Already approved.** Execute the four general-only view splits under the unchanged current policy. |
| Unassigned structural algebra | 6 | 7 | **Decision needed.** Set the assessed numerical context for structural tasks before completing sign/zero annotations. |
| Arithmetic / whole-number number lines | 6 | 0 | **Decision needed.** Approve two narrow origin/reference producers; the mathematical zero witness itself is settled. |
| Product / division word problems | 9 | 0 | **Decision needed.** Resolve the required-model versus reference-solution boundary. |
| Elapsed / interval time | 6 | 0 | **Decision needed.** Resolve whether the whole-hour reference's minute component is an assessed zero quantity. |
| **Total** | **51** | **7** | **24 already approved; 34 need the four decisions below.** |

### Recommended next batch: the approved 24 supplied division cases

The existing approval of four general-model-only leaves remains valid. The later request to
reassess necessity and check targets is now satisfied: all four tasks have current production
targets, and the origin is an actual represented numerical 0 in both Question and Solution.
Current policy requires this distinction; no narrower qualification has been adopted. The earlier
phrase "await the final zero-scope disposition" therefore does not block this already approved
batch while the current policy remains in force. No new split approval or global zero-policy
decision is required to implement it. The nine open word cases remain outside this batch.

| Existing ID retained for quotient models | New general-only ID | Requirements |
|---|---|---:|
| `fractions-division-execution` | `fractions-general-division-execution` | 6 |
| `fractions-division-interpretation` | `fractions-general-division-interpretation` | 6 |
| `fractions-division-inverse-explanation` | `fractions-general-division-inverse-explanation` | 6 |
| `fractions-division-story-creation` | `fractions-general-division-story-creation` | 6 |

Each new leaf accepts the existing `FractionDivisionRelationProblem`, reuses its rendering body,
and invariantly declares the evidenced `NumbersWithZero`, `Numberline` and `BarModel`. The drawn
proportional bars are one-dimensional; a rectangle story does not turn that diagram into an
`AreaModel`. Each original leaf narrows to `FractionQuotientProblem`, retaining its existing
capabilities and all legacy zero/nonzero cases. Do not add WithZero to the shared union leaf or
the general generator: the former conflicts with legacy ownership, and the latter would also
claim it for the unresolved open word task.

A complete in-memory catalog migration verifies **12 general tuples to 12 exact successors**,
with no missing successor or unexpected match. All **16 legacy tuples / 42 choices** retain their
existing IDs and labels: **28 WithoutZero and 14 WithZero**. Total targets, tuples and choices stay
**1,013 / 1,213 / 1,578**. The unchanged evaluator finds no non-range omission or conflict in any
of the 24 projected new annotation sets. These are migration/design proofs, not implemented
closures; implementation must reproduce them with the real source catalog and a fresh full audit.

Proposed coherent checkpoints:

1. **Execution and contract migration: six requirements.** Add the general execution leaf and
   narrow its existing quotient counterpart atomically with typed mappings and tests. Retain the
   three exact general successors and four legacy execution routes. Expected findings: **58 to 52**.
2. **Other three projections: 18 requirements.** Apply the same narrow migration to interpretation,
   inverse explanation and story creation. Leave construction and word-problem contracts intact.
   Expected findings: **52 to 34**, comprising **27 zero and seven sign**.
3. **Full acceptance and backlog record.** Compare all target-route successors and assignments;
   check ownership, eligibility and payload rejection; verify model witnesses in both modes,
   same-value rendering, unchanged producer support/sampling/random continuation and correct new
   replay/cache identities; run the required checks and full coverage, then commit the acceptance
   record on this branch. Reconcile any newly exposed findings separately from the 24 old lineages.

No target, generator mathematics or sampling law needs changing. Same-value rendering can remain
identical. New view IDs deliberately change sample keys, seeds, concrete seeded exercises, replay
receipts and affected cache identities, as already disclosed for this approved split. No graph,
ownership exception, inference adapter or automatic completion is needed. The outer Area allowlist
and range-policy exclusion remain unchanged. Dataset regeneration/VQA still wait for source readiness.

### Four decisions for the other 34 requirements

Historical framing: the current tags and conclusions are in
[strategy refinement](#strategy-refinement-conclusions-and-open-design-2026-10-30). The default
two-number-line-producer, clock WithoutZero and algebraic-polarity preservation recommendations
below are superseded. Algebra now has a generic sign/zero classification cutoff; the fifth
general-division word leaf and required-model principle are agreed.

1. **Structural algebra: 13.** Should an unassigned structural expression require a whole-frame
   sign/zero classification, or should completeness follow the numerical quantities actually
   assessed? Recommendation: qualify structural applicability around the assessed competency,
   retaining explicit supported coefficient claims, rather than restricting variable domains or
   adding hints. The quotient's settled WithoutZero claim remains valid. Explicit coefficient
   zero/negative profiles can add truthful presence labels, but positive coefficients do not prove
   absence for an unassigned variable. Splitting the current coefficient case into zero / negative /
   positive profiles would leave four unresolved profile facets in place of two, increasing the
   global raw count from 58 to 60 under the current interpretation. Do not add that complexity as
   a gap-closing batch before settling applicability. A policy retirement must be recorded separately
   from a labeling repair. Two concrete boundary examples are the implicit coefficient `-b` when
   identifying the signed term `-(bx)`, and the negative root `0*x-b=-b` that the coefficient task
   never asks to evaluate. Counting the former as assessed would support one invariant sign repair;
   do not derive a negative term value from a subtraction symbol or an unknown variable binding.
2. **Number-line ownership: six.** Approve two dedicated canonical number-line reference producers,
   reusing the existing arithmetic/scalar samplers and consuming views? Recommendation: yes. Their
   actual numerical origin is already visible in both modes; the missing decision is the rare
   producer/type migration. A view zero invariant overlaps generic producer zero capabilities under
   SPEC-8/SPEC-11, while forcing an operand or marked scalar to zero changes the wrong mathematics.
   Preserve exact target-route successors and disclose new producer/sample identities and seeds.
3. **Open fraction word problems: nine.** Is the particular solution model required competency
   evidence, or one reference method? Recommendation: retain the authored models and make any
   genuinely required model expectation unambiguous in Question; otherwise review how the common
   competency annotation treats an unassessed solution illustration. Neither choice permits a
   blanket WithoutZero: some supported division cases have an actual zero dividend. This is not
   permission to remove models, add mode-specific labels or give the paired Solution to the judge.
4. **Elapsed/interval time: six.** Do the tasks assess positive timestamps, elapsed durations and
   counts, with `h:00` serving as a reference instant, or also assess its zero-minute component?
   Recommendation: use the duration/count interpretation; it supports six WithoutZero invariants
   without changing sampling or rendering. All relevant operands and results are strictly positive.
   That numerical proof needs the stated competency premise: existing minute-reading tasks do
   assess minute=0, so "zero is not a digit" alone does not resolve this reserved choice. One
   decision covers all six; it is not six architectural approvals.

No additional complete autonomous closure is established for these 34 under the unchanged
contracts. Partial coefficient evidence and positive clock arithmetic are documented above without
silently choosing their unresolved competency interpretation. The 24 approved cases can proceed
independently of these decisions. Stored findings remain **2,542 raw / 2,528 distinct**; this review
does not regenerate data, run VQA or claim dataset acceptance.

Evidence is under `temp/remaining-58-review/`: fresh audit and exact inventory, fraction migration
and unchanged-evaluator projection, algebra/coefficient probes, and time/number-line review. The
existing exact target suffix map in the historical split proposal remains the migration reference.

## Autonomous zero/sign implementation (2026-10-30)

The five repairs below were approved in two checkpoints, including the finite profiles'
incidental sampling changes. Targets, the outer Area allowlist and range-policy exclusion remain
unchanged. These are matching-capable declarations; no inference, adapters, automatic completion
or dependency-policy changes are introduced. The following 63-requirement analysis is retained
below as the baseline and decision record.

### ZS-A1 — Even remainder and symbolic quotient

Implemented two additive zero declarations. The dedicated grouping producer completes its existing
even aliases with `NumbersWithZero`, since every even grouping has remainder zero. The shared
counting schema and all samplers remain unchanged. The algebra producer supports a relation-qualified
zero-only bundle resolving to the existing `numericProfile: 0`: a positive literal divided by a
valid nonzero variable has no zero quantity. The quotient's sign remains unresolved; the bundle
does not invent a sign claim. Empty quotient bundles are rejected before generation, while other
symbolic contexts retain their existing unresolved claims.

The fresh report-only audit reduces non-range source requirements **63 to 61: 54 zero and seven
sign**. All **1,013 targets / 1,213 tuples / 1,575 choices** remain covered, with no new routes.
Exactly two choices gain their expected zero label. Across 832 planned draws, configurations,
mathematics, random continuation, content/task fingerprints and 1,664 Question/Solution SSR outputs
remain identical. Source provenance refreshes the owning plans' input identities; unaffected
semantic plan hashes and assignments are unchanged. Direct/planned resolver tests cover the
zero-only claim and reject invented signs or zero presence.

The audit has no conflicts, invalid contexts, row/contract errors, incomplete enumeration or
pending inference. Stored findings remain unchanged until regeneration. Evidence is under
`temp/zero-sign-autonomous/` (`before.json`, `a1.json`, comparisons, audit and validation logs).
Types, spec ownership, label eligibility, standards and documentation checks pass. The complete
suite passed 7,144 tests and exposed two obsolete parity assertions; after correcting those
assertions, both pass in their focused rerun. The second checkpoint reruns the complete coverage
gate against the combined implementation.
Checkpoint commit: `6453df63`. No deferred semantic decision is credited as closed.

### ZS-A2 — Odd grouping and decimal whole quantities

Implemented the other three repairs with finite, matching-capable mathematical profiles:

- The existing grouping field resolves to `even`, `singleton-odd` or `positive-odd`. Count 1
  has zero-sized groups and is WithZero; odd counts 3..19 are WithoutZero. Payload parity remains
  ordinary `even`/`odd`. Bare odd requests complete to one of the two declared profiles before
  generation. There is no unlabelled `any` default left in this dedicated producer; the shared
  scalar-counting schema is unchanged. Bounds and parity/zero compatibility reject empty domains
  before sampling. A feasible singleton still consumes the scalar sampler's one draw.
- Decimal reading selects zero-whole or positive-whole source values, then builds the same three
  neighboring comparison values. Every comparison retains the source's whole quantity and a
  strictly positive fraction.
- Decimal numeral writing now uses the writer's existing corrected zero-whole profiles, just
  like number-name writing. Both use one shared conditional sampler. The unconditioned source
  sampler, its precision/internal-placeholder probabilities and comparison construction are
  unchanged. Existing number-name profiles retain their configurations and random continuation.

The zero predicate is numerical `wholePart === 0`, never the presence of the digit `0`:
`0.205` names zero wholes, whereas `2.05` does not introduce numerical zero. The finite profiles
preserve every supported value, all 20 parity collections, all 9,990 canonical source decimals
and their comparison relations. No payload contract, view, rendering instruction or target changes.

For each of the three affected targets, the authoritative plan has two equally selected profiles.
The singleton odd share changes from 1/10 to 1/2; each other odd count changes from 1/10 to 1/18.
Zero-whole decimals likewise change from a raw 1/10 share to a 1/2 profile share. Conditional
decimal precision/digit-pattern probabilities retain their original law. These are plan/sampler
probabilities, not a balancing guarantee for a deduplicated dataset. Seeded payloads, configuration
and random continuation may change in these three slices, as approved; same-value rendering does
not. Broad unqualified direct grouping requests now select complete profiles instead of `any`.

The combined batch closes **five original zero requirements: 63 to 61 to 58**, leaving **51 zero
and seven sign requirements**. There are no policy retirements. The outstanding work remains
**24 requirements with a previously approved conditional split path, plus 34 requiring the semantic
or ownership decisions in the review below**. Source readiness remains blocked by those findings
and the separately recorded reasoning-view correctness item. Stored-dataset acceptance still needs
the later readiness regeneration and validation; this source batch does not regenerate it.

Complete matching retains **1,013 targets / 1,213 tuples**, with no added or lost route. Choices
increase **1,575 to 1,578**, exactly one extra choice for each of the three profile targets. All
736 unaffected planned probes retain configurations, payloads and random continuation, including
even parity and existing name-writing profiles. The 96 accepted profile probes all carry truthful
zero claims; all 1,664 original same-value Question/Solution SSR comparisons remain identical.
Direct API comparisons separately preserve 368 unaffected probes and validate 48 profile probes.

Finite proofs exhaust all 20 collection counts and the decimal sampler's 10,080 weighted raw paths
(9,990 canonical values), including every comparison offset. Parity tests independently compare
4,400 bound/parity/zero combinations and 1,728 interval/profile domains with concrete count sets.
Replay tests preserve actual admitted aliases rather than using `produces` or sampled outcomes as
source-completeness proof. Ordinary source/configuration identities invalidate affected replay
receipts; matching and replay machinery are unchanged.

The final audit has **58 requirements across 52 selections**, with zero conflicts, invalid
contexts, row/contract errors, incomplete enumeration or pending/invalid inference. Stored findings
remain **2,542 raw / 2,528 distinct** and the stored generation is unchanged. Source report-only
range findings increase **587 to 589** because the two decimal profiles each add a choice with an
existing range omission; range policy and its exclusion remain unchanged. These are recorded
separately from the five closed non-range lineages. Evidence is under
`temp/zero-sign-autonomous/` (`a2.json`, `a2-comparison.json`, final audit, preservation and independent
verification); the independent checks retain the original baseline and first checkpoint.

Final gates pass: **885 test files / 7,152 tests**, all generator coverage thresholds, types,
spec ownership, label eligibility, standards and documentation. Coverage is **98.34% statements,
97.00% branches, 100% functions and 99.44% lines**. All seven target files, all 15 dependency
implementation files, the package pin, renderer sources and unrelated working changes are
preserved. The two pre-existing algebra-file patches remain unstaged and unchanged; the first
checkpoint stages only its own additive repair.

## Remaining zero/sign review (2026-10-30)

Current baseline: `09485d7c`, ontology `0.32.0-pre.1.00409a39c911`. A fresh report-only audit
confirms **63 non-range source requirements: 56 zero and seven sign**, across **56 selections,
37 target/generator/view tuples, 15 producer/view pairs and ten producers**. Its complete JSON is
byte-identical to the model-scope adoption's final audit. The following allocation supersedes the
historical statement that all 63 require user decisions: **five now have a supported autonomous
repair path; 58 remain conditional on the decisions below**. This review implements no repair,
changes no policy and credits no closure or retirement.

Of the 58 conditional requirements, **24 already have an approved structural repair path**;
they await the final zero-scope disposition rather than another split approval. The other **34**
need the concrete semantic or ownership choices below. Do not describe all 58 as new approvals.

| Current family | Zero | Sign | Autonomous next work | Decision-dependent remainder |
|---|---:|---:|---:|---:|
| Parity grouping | 2 | 0 | 2 | 0 |
| Decimal reading / numeral writing | 2 | 0 | 2 | 0 |
| Structural algebra | 7 | 7 | 1 | 13 |
| Arithmetic / whole-number number lines | 6 | 0 | 0 | 6 |
| Four supplied general-division model tasks | 24 | 0 | 0 | 24 |
| Product / division word problems | 9 | 0 | 0 | 9 |
| Elapsed time / interval stories | 6 | 0 | 0 | 6 |
| **Total** | **56** | **7** | **5** | **58** |

### Proposed next batch: five zero repairs in two checkpoints

All five use ordinary matching-capable declarations or the already reviewed finite-profile
method. They need no new ontology, producer/view split, ownership mechanism, evidence adapter,
payload classification, automatic completion or change to independent Question/Solution judging.
Preserve every existing target and its coverage, the Area allowlist and range-policy exclusion.
The finite-profile continuation agreement already covers settled mathematical partitions and
their disclosed incidental sampling effects; do not request another architecture approval merely
because a profile is needed. This analysis request does not implement those profiles.

**ZS-A1 — Two repairs with unchanged mathematical sampling.**

| Repair | Requirement | Proof and minimal approach |
|---|---:|---|
| Even parity | 1 | Every even count 2..20 has remainder zero, shown as “None” in both modes. Add `NumbersWithZero` to the dedicated producer's existing even choice, retaining its resolved parity value and scalar sampler. Keep the shared counting schema's other consumers unchanged. |
| Symbolic quotient | 1 | Target `6.EE.A.2b-identify-expression-parts~2757a785` represents `a/(x)`, with a in 2..9 and the mathematically required x != 0. The numerator, admissible denominator and quotient are all nonzero. Add a relation-qualified zero-only `NumbersWithoutZero` capability bundle equivalent to existing `numericProfile: 0`. |

The quotient's existing resolver/compatibility contract assumes complete sign-plus-zero bundles.
Extend that assumption narrowly to express the partial zero claim; do not assign a sign, duplicate
the Scope between schema fields or introduce rejection sampling. Preserve direct and planned
configuration resolution and the existing raw draws. Sign remains open because x and a/x can
be positive or negative. Prefer this existing owner-schema extension to `inferredLabels`, whose
matching caveat would be unnecessary here.

Expected original-lineage accounting after verification: **63 to 61** (54 zero, seven sign).

**ZS-A2 — Three repairs through settled finite mathematical profiles.**

| Repair | Requirements | Supported partition |
|---|---:|---|
| Odd parity | 1 | Count 1 has two empty groups and remainder 1: WithZero. Counts 3..19 have positive equal-group sizes and remainder 1: WithoutZero. The canonical grouping producer already exists; no further producer approval is needed. |
| Decimal reading | 1 | The source and all three comparison names share the same whole quantity. Select numerical zero-whole versus positive-whole profiles before generating the complete relation. |
| Decimal numeral writing | 1 | Extend the existing writer's corrected numerical zero profiles to its `DecimalNotation` choice. The given number name explicitly identifies the whole quantity in both modes. |

For decimals the settled predicate is `wholePart === 0`, as already used by number-name writing.
`0.205` names zero wholes; `2.05` names two wholes and five hundredths, with no numerical zero
introduced by its internal digit. Reading's offsets cannot create a zero fractional quantity:
for f in 1..999 and d in {1,10,100}, use f+d when it fits, otherwise f-d; the latter is strictly
positive. No digit-string test or implicit decomposition into every possible place is justified.

Preserve all supported odd counts, decimals and comparison relations, and same-value rendering.
These profiles can change configurations, seeded payloads, random continuation and mixture
probabilities. In a simple equally sampled two-profile implementation, singleton odd counts and
zero-whole decimals each move from their raw 1/10 share to 1/2; verify the actual planner mixture
and record it. Do not add balancing machinery solely to restore the former mix. Existing
number-name profiles and their truthful matching capabilities must remain intact.

Expected further original-lineage accounting: **61 to 58** (51 zero, seven sign). These are five
proposed repairs, not guaranteed net totals before implementation: enumerate all resulting choices,
retain every old route, inspect any valid new routes and account separately for new obligations.

For each checkpoint, capture matching/choice and replay baselines; prove the complete mathematical
domain and both modes; test owner/resolver contracts and direct/planned paths; re-audit with zero
new conflicts, invalid contexts, contract errors or incomplete enumerations; preserve unrelated
work and commit the coherent change. Count the quotient's remaining sign finding only once.

### Decisions and conditional work after that batch

**ZS-D1 — Structural algebra: 13 requirements (six zero, seven sign).** Should automatic
sign/zero completeness apply to unassigned structural expressions, and which implicit numerical
components are assessed? For `a+x`, x=-a gives a zero result while x=1 need not; neither image
assigns x. Rebinding seven fixed frames to 34 admissible values leaves all 68 Question/Solution
renderings unchanged. A hidden binding cannot justify the visible task's polarity.

Recommendation: refine applicability around the assessed numerical competency rather than
restrict x, add domain hints or change evaluation inputs. Retain provable explicit claims such as
the quotient repair. This would be a separately approved policy change, with retirements counted
apart from repairs. Two narrower questions remain within this topic: does the implicit coefficient
-b count in a Term task that shows `-(bx)` without assessing that coefficient; and how should
explicit zero/negative coefficients be retained? Coefficient 0 and -3/-1 give real presence evidence,
but the current configuration mixes all six coefficient values. Future preselected categories can
support partial claims; they do not justify inventing the other polarity or claiming full closure.

**ZS-D2 — Number-line ownership: six zero requirements.** The represented numerical origin 0 is
already proven in both modes. This is an ownership/design question, not doubt about a zero glyph.
Adding a view invariant conflicts with the generic producers' supported zero ownership under
SPEC-8/SPEC-11; forcing their current `requireZero` would constrain operands or the marked scalar
for the wrong reason. Recommendation: approve the two previously proposed narrow origin/reference
producers, reusing the existing samplers and views. Prepare exact route successors and disclose
new producer/sample identities and seeded outcomes. A rare new producer migration still needs
confirmation; no cross-owner inference or global ownership exception is proposed.

**ZS-D3 — Supplied fraction models: 24 zero requirements.** Four general-division projections
show numerical origin 0 in both modes, but their shared leaves also admit **28 legacy WithoutZero
selections**. A blanket view claim would conflict with those valid cases. The four general-only
projection leaves were already approved; that approval is not requested again. The remaining
choice is whether these origins remain within the final zero-completeness scope. Recommendation:
if they do, execute the already approved split and invariant declarations with a full migration
review; if a narrower competency qualification removes the obligation, record policy retirements
and reassess the split's necessity first. Keep current models and targets in either case.

**ZS-D4 — Open fraction word problems: nine zero requirements.** Three product and six general
division selections have a reference model's zero origin in Solution, while Question does not
supply or require that specific model. Decide whether the representation is part of the required
competency or a particular reference solution. Recommendation: preserve the authored models and
make that competency boundary consistent before adding a common annotation. If a fixed model is
required, its genuine task requirement must be unambiguous in Question; otherwise completeness
needs a reviewed treatment of the unassessed illustration. Neither option licenses a false
WithoutZero: general proper-division profiles can also generate an actual zero dividend. Do not
remove entire models, add mode-specific labels or supply the paired Solution to the question judge.

**ZS-D5 — Clock references: six zero requirements.** Decide whether a positive timestamp such
as `9:00` in the required solution assesses a separate zero-minute quantity, or merely anchors
positive elapsed counts. All canonical duration addends, elapsed values and interval offsets are
strictly positive; padding digits and hidden clock seconds are not numerical-zero evidence.
Recommendation: assess elapsed quantities, with an explicit zero-minute reference counted only
when it is part of the competency, not from the timestamp glyphs alone. Under that interpretation
six WithoutZero invariants are available. If the whole-hour reference itself is assessed as a
zero-minute origin, agree one consistent Question/Solution competency treatment instead.

### The proposed field rule does not close this backlog

The positive test “every Area is beneath Arithmetic, IntuitiveMathematics, FormalMathematics or
NumberTheory” is compatible with all **154 explicit-zero targets**, their **380 admitted selections**,
and every currently asserted-zero source selection: **1,065 selections / 585 targets / 731 tuples**.
SetTheory remains excluded. This is an exhaustive current-catalog result, not a promise about
future contexts, and does not expand the existing outer Area allowlist.

It nevertheless retires **zero** of these 63 requirements: the current outer three roots are a
subset of that four-root list. FormalMathematics also contains AlgebraicExpression, so the field
test alone does not exempt structural algebra. Adding an all-number-kinds integer test would
retire 35 zero requirements but leave 21 zero and all seven sign requirements, including structural
cases caught by integer literals. That is a policy alternative needing a semantic decision, not
an automatic repair or the settled integer-only operand-digit rule. Do not silently add it.
If such a narrower policy is chosen, revisit the affected proposed profiles before implementing
them solely to satisfy an obligation being retired. Keep repair, retirement and structural
migration accounting separate.

### Evidence and acceptance status

Evidence is in `temp/remaining-zero-sign-review/`: the fresh audit, exact `inventory.json`,
`allocation.json` (all 63 assigned once), `algebra.md` and its probe, `foundations.md` and its
exhaustive current-target test, and `fractions.md` with actual model counterexamples. Mathematical
construction proofs and finite enumeration establish universal claims; rendered probes are
counterexamples/preservation evidence, not exhaustive classifier or random-stream validation.

No production code, targets, ontology, Area allowlist, range policy, payload, renderer or sampler
changes in this review. Stored findings remain **2,542 raw / 2,528 distinct**; no dataset generation
or live VQA runs. The separate recorded reasoning-view correctness item is outside these 63 and
retains its readiness requirement. The next implementation recommendation is **ZS-A1 then ZS-A2**,
while the concrete decisions above remain separate from verified additive closures.

## Fraction-model representation Scopes (2026-10-30)

### Implemented: three Numberline declarations

The user approved adding the existing eligible `Scope.Numberline` to these views' invariant
`generalLabels`:

- `fractions-division-model-construction`: Question supplies a numbered common-unit frame;
  Solution completes it with dividend and divisor-sized groups on the same scale.
- `fractions-product-partition-interpretation`: both modes show the graduated meter ruler above
  the measured partition strips.
- `fractions-product-story-creation`: both modes show that same ruler and partition model.

These are view-owned representation claims under SPEC-V5, using the specific eligible descriptor
under SPEC-2 and SPEC-3. No ancestor representation label is added. The schemas remain empty;
there is no inference, adapter, completion or change to a target, payload, renderer or sampler.
The dependency graph, its Area allowlist and range-policy exclusion remain unchanged.

### Released ontology additions for the remaining model forms

The user has implemented both descriptors. The published
[preview `0.32.0-pre.1.00409a39c911`](https://github.com/christian-bick/edugraph-ontology/releases/tag/preview-0.32.0-pre.1.00409a39c911)
was verified on 2026-10-30 against release commit `00409a39c911fa79adb911bf6b724a9d34473588`.
The content package previously pinned `0.31.0-pre.58.9231304124e9`. The adoption checkpoint below
records the explicit upgrade and keeps package effects separate from declaration effects.

| Released Scope | Meaning | Specialization parent | Current application |
|---|---|---|---|
| `BarModel` | Numerical values, quantities and arithmetic relationships encoded by proportional bar or strip lengths against an identified unit or reference whole. | `SpatialNumbers` | Product partition strips, general division's common-unit grouping bars, and positive legacy quotient/sharing strips. Strip model and tape diagram are names for this form rather than separate requested labels. |
| `AreaModel` | Numerical values, quantities and arithmetic relationships encoded by two-dimensional region areas against an identified area unit or reference whole. | `SpatialNumbers` | Fractional rectangle tiling and area/product models. An actual diagram may separately support `VisualNumbers`. |

The preview broadens `SpatialNumbers` to positions or extents across one or more dimensions,
so `AreaModel` now has a more specific parent than our original `NumberRepresentation` proposal.
It also records `BarModel translates OneDimensional`, `AreaModel translates TwoDimensional`,
and `AreaModel expands BarModel, NumberArray`. These are not extra inherited annotations:
matching substitution still follows only `specializes`. A drawn area model does not automatically
claim a bar model or rectangular array.

These descriptors describe representations, so `specializes` expresses a true substitutable
capability. They need no new organizational parent or constituent children. A rectangle is an
`AreaModel` only when its area encodes the quantities: the decorative thickness of a length strip
does not make it an area model. Neither descriptor claims a geometric competency or the Ability
to construct a model merely because the representation is present.

If distinguishing division grouping from other bars is a classification objective, a further
optional `CommonUnitGroupingModel` could specialize `BarModel`: quantities represented by bars
partitioned into one shared unit and grouped into divisor-sized portions, including a partial
final group, to express a quotient. The first two descriptors suffice for the current model-form
inventory; this extra subtype is not necessary merely to record that a bar model is used.

### Ontology preview adoption checkpoint

The user approved upgrading the package and implementing the five reviewed declarations on
2026-10-30. `package.json`, `package-lock.json` and the installed package now agree on
`0.32.0-pre.1.00409a39c911`, pinned to the exact release asset above. Its SHA-256 is
`02d5e6288451cb60510636e3b874d3f9c0d2a6bad9428468a87e59d298c18b08`; the locked integrity is
`sha512-8r5icjE1wcIiNcnTLQ63W8oev2oMxB7RybblCrecv6+KLykTul4E00gDTf4Bv0bQbpLtIvSxc95tDD6G1PqPeg==`.
No other dependency entry changes. Lifecycle scripts were disabled during installation.

Independent inspection of both complete packaged snapshots finds **1,489 to 1,491 descriptors**
and **7,934 to 7,948 authored assertions**. The only changed subjects are the two new Scopes
and `SpatialNumbers`' definition/comment. All Areas, Abilities, schema contracts, package exports
and executable library files are unchanged; generated Scope exports and the bundled snapshot
are the only changed `dist` files. Both new labels are eligible and specialize `SpatialNumbers`.
Explicit negative checks confirm that `expands` and `translates` provide no matching substitution.

Before any view declaration changes, the full comparison preserves **1,013 target IDs and complete
label sets, 1,213 tuples and 1,575 exact joint choices**. No plan, variant or annotation changes
at this package-only checkpoint. Across the five-view slice (**nine targets / eleven tuples**),
**132 paired planned draws** retain configurations, all random continuation, payloads, content/task
fingerprints and **264 exact Question/Solution SSR outputs**. All 1,728 protected implementation,
target and dependency source files remain byte-identical.

Types, label eligibility, generator/view contracts and CCSS standards validation pass. The fresh
report-only audit has the same assessments and summary, including **63 non-range source findings
(56 zero, seven sign)** and the same stored generation. The authored dependency graph, Area
allowlist and range-policy exclusion are unchanged. Its ontology-bound policy identity refreshes
from `fe531bf775d9274b7189920e3786608c10dd089980c32ff062bf7da76fb33d9f`
to `b1074c6c2c3db6b9c093424259a54cc23e578a42460ff2c57df4ca58eb3ba70e`;
The refresh records the new package provenance without retiring a policy or closing a dependency gap.
Independent decomposition confirms that the inner evaluator semantic hash remains
`87a92ce3164e7f9876bcc61a83c5760300a7d328e774e75955ed2bf18a4d8859`.
Only the outer audit identity changes, because its ontology provenance records the new package
version, dependency URL, resolved URL and integrity; implementation digests are identical.
Stored dataset regeneration and VQA remain deferred to source/content readiness.

Package effects are recorded under `temp/model-scope-adoption/`: `release.json`,
`semantic-verification.json`, `before.json`, `package-only.json`,
`package-only-comparison.json`, `package-audit/` and the adoption validation logs.
The pre-existing package pin is deliberately superseded; other dependency entries and unrelated
work remain intact. Earlier v0.32 migration artifacts retain their original version and provenance.

### Implemented: five model declarations

The complete producer and Question/Solution review supports these five invariant declarations,
now added to the existing views' `generalLabels`. They change no target, renderer, sampler or
payload. Schemas remain empty, and existing `Numberline` annotations remain:

| View | Additional Scope | Evidence across its supported domain |
|---|---|---|
| `fractions-product-partition-interpretation` | `BarModel` | Both modes retain proportional measured strips, their reference quantity and equal-part structure. |
| `fractions-product-story-creation` | `BarModel` | Both modes retain the same measured strip model used to formulate the story. |
| `fractions-division-execution` | `BarModel` | General inputs have proportional common-unit/group bars. Legacy inputs have sharing strips; the zero-dividend execution case retains an explicit unit-partition reference strip in both modes. |
| `fractions-area-tiling-understanding` | `AreaModel` | Both modes show the measured rectangle, congruent unit-fraction square tiles and their area unit. |
| `fractions-rectangle-area` | `AreaModel` | Both modes show the fractional rectangle and ask for or reveal its side-length product and area in square units. |

The package adoption was committed separately as `ca298bbd` after package-only verification.
These ordinary matching-capable declarations are view-owned under SPEC-V5, use eligible specific
descriptors under SPEC-2/SPEC-3, and need no inference, adapter or completion. No `SpatialNumbers`
ancestor, `NumberArray`, dimensional Scope or new Ability is automatically appended.
Construction frames, mixed zero-text branches and Solution-only model contexts retain the
separate review boundaries below. The Area allowlist, range-policy exclusion and zero/sign
dependency policy are unaffected by this batch.

The independent three-phase comparison (old package, new package alone, then new declarations)
retains all **1,013 targets, 1,213 tuples and 1,575 joint choices**. Exactly **24 selections**
across **nine targets / eleven tuples** gain one label: **22 `BarModel` and two `AreaModel`**.
Only those eleven plan identities and 24 variant identities change at the declaration checkpoint;
all selected schema receipts and mathematical configuration domains are identical. Every one of
the **132 paired draws / 264 Question/Solution SSR outputs** remains identical in payload,
configuration, random continuation, content/task fingerprint and rendered markup. All 1,728
protected implementation, target and graph files remain byte-identical.

Focused verification passes **nine tests across three files**. Tests retain the Numberline checks
and examine proportional bar lengths and selected parts, the complete general/legacy division
profiles including zero's separate one-meter reference, measured rectangle proportions and
congruent unit-fraction tiles in both modes. Types, eligibility and generator/view contracts pass.
The final report-only audit preserves every existing assessment and inference outcome, all
**63 non-range source requirements** and **2,542 raw stored requirements**. It introduces no
conflict, invalid context, row/contract error or incomplete tuple. Its hash agrees with the
package-only audit. No stored annotations, images, VQA records or dataset pointer are rewritten.

Evidence: `temp/model-scope-adoption/independent-verification.md`, the three capture JSONs and
comparison reports, `final-audit-verification.json`, and the final validation logs.

The final **`npm run test:coverage` passes 885 files / 7,143 tests**, including every generator
coverage threshold. Aggregate generator coverage is **98.35% statements, 96.99% branches,
100% functions and 99.44% lines**. Full results are in `full-coverage.log` and
`full-coverage-summary.json` under that evidence directory. All seven target files, 15 dependency
implementation files and 3,372 unowned baseline files are byte-preserved. All 185 pre-existing
dirty paths outside the task-owned package/documentation files are byte-preserved; unrelated
README/DOCS edits remain unstaged. The only dependency change is the explicitly approved ontology
pin and provenance. The two checkpoints validate the current working tree without publishing
a dataset or claiming that its stored labels have been refreshed.

### Remaining declaration boundaries

| Case | Suggested Scope(s) | What remains before declaring them |
|---|---|---|
| General numerical division models | Existing `Numberline`; released `BarModel` for the proportional bars, or the optional grouping subtype if adopted. | Four other both-mode leaves share their spec with legacy strip producers. `Numberline` is true for the general branch, not the whole shared view. Construction's blank frame needs a distinct review against the required representation. |
| Legacy quotient/sharing strips | Existing `SpatialNumbers`; released `BarModel`. | Positive strips support these claims. Several zero branches show only text, so a blanket invariant would overclaim. Execution now declares `BarModel` across its supported branches, including its separate unit-reference diagram. |
| Product partition models | Existing `Numberline` and released `BarModel`, now implemented in interpretation/story creation. | Existing `EqualShares` describes equal partitioning and remains generator-owned; it is not a substitute model name. Other task projections still need their own complete evidence review. |
| Fractional rectangle tiling/area models | Released `AreaModel`; existing `VisualNumbers` for actual diagrams. | `AreaModel` is now declared in the two fixed rectangle views above. Do not transfer this claim to length-only strips or automatically extend it to construction. |
| Product/division word-problem Solution models | Released `BarModel`, with existing `Numberline` only where there is a numbered axis. | Current Questions do not supply or require that specific representation. A new ontology term alone does not resolve the shared Question/Solution declaration boundary or the division view's mixed producer forms. Retain the authored models. |

`Numberline` and `EqualShares` remain independent properties of a bar model: an unnumbered strip
does not imply a numerical axis, and proportional bars need not partition a whole into equal
shares. Existing `MeterScale` can describe the product tasks' meter quantities, including prose-only
Questions; it does not identify the visual model and needs no ontology addition. No generic
Solution-model Scope, mode-specific annotation mechanism or automatic target strengthening is proposed.

### Verification

Focused view tests pass **24 tests across four files**, including the actual axes and zero/one
ticks in Question and Solution mode across every supported producer profile. Types, label
eligibility and generator/view specification checks pass. The independent catalog comparison
preserves all **1,013 target IDs and label sets, 1,213 tuples and 1,575 admitted selections**,
with no added or lost target route. Exactly **five tuples / ten selections** gain `Numberline`;
all joint schema-choice receipts and domains remain identical. Annotation/plan identities change
for that slice as expected; the change does not claim old dataset annotations have been refreshed.
Sixty before/after planned draw pairs (12 seeds for each of the five tuples) retain generator/view
configurations, payload data, resolution/generation random states and prepared-view continuation.
Their final annotations differ only by `Numberline`. All seven target files, 3,379 unowned files
and 189 pre-existing dirty paths are byte-preserved.

The report-only audit retains **63 non-range source requirements: 56 zero and seven sign**.
All selection assessments, inference outcomes and **2,542 raw non-range stored findings** remain
unchanged. There are no conflicts, invalid contexts, row/contract errors or incomplete tuples.
The policy hash is unchanged; this representation repair is not credited as closing a zero/sign
dependency gap. Regeneration and VQA remain deferred to source/content readiness.

Evidence is under `temp/numberline-scope-additions/`: focused/type/spec/label logs,
`independent-matching.json`, `independent-draws.json`, `audit-verification.json`, and the preservation manifest. The ontology
inventory and renderer review are under `temp/model-scope-review/`.

## Numerical-zero repairs and model falsification (2026-10-29)

This section supersedes the earlier digit/coefficient interpretations and the proposal to remove
both word-problem models. The user confirmed that NumbersWithZero/NumbersWithoutZero describe
numerical zero, never a zero character in a numeral. A labelled digit column alone is not sufficient
proof. Conversely, a zero operand/result in a clearly elicited or illustrated calculation remains
numerical evidence even when represented by a single column entry.

The fresh target review retains all seven explicit WithZero targets: zero numeral/cardinality,
three zero-result subtraction tasks, contextual zero and zero's opposite. None asks for a zero
digit. Confirmed digit-only misuse belongs to provider declarations and their sampling predicates;
the repair does not remove or rewrite targets.

### Implemented numerical repairs

- Integer writing uses the scalar value at every magnitude. The old `>1000` digit partition and
  counting/ranking machinery are removed. Positive Grade-4 ranges retain every positive value,
  including 1005, and admit only WithoutZero; the existing Kindergarten scalar-zero cases remain.
- Decimal number-name writing retains matching-capable profiles, but WithZero requires the zero
  whole quantity that the actual prompt asks the learner to name. `2.05` is supported by WithoutZero;
  `0.205`, whose requested name includes zero wholes, remains WithZero. The raw decimal sampler is
  unchanged; unused padding and internal zero digits are not witnesses.
- Standard integer division tests the numerical values of operands, quotient, partial dividends,
  products and required remainders. `102 / 7` belongs to WithoutZero; `65 / 3` retains WithZero from
  its required intermediate `6 - 6 = 0`. Initialization flags and numeral strings are excluded.
- Standard integer addition/subtraction retains its existing WithoutZero capability but now checks
  the actual elicited column calculations. It accepts `125 + 185 = 310`, whose zero result digit
  records the positive sum `5 + 5 = 10`, and rejects the illustrated zero-depletion path for
  `815 - 349`. A zero arithmetic operand or result remains disallowed; unused carry flags do not
  create an operand. The old numeral-string exclusion is removed.

Checkpoints: `e1a5808c` (division), `901ecde0` (writing), and `8f7c6314` (column arithmetic).
These are pre-generation constraints
on existing matching-capable declarations, not adapters or label completion after sampling.
Correcting the profile partitions changes conditional sampling and seeded replay; preserving
incorrect partitions would preserve false claims. Payload contracts and same-value rendering remain.

### Falsified algorithm claims and the borrowing question

The actual standard-subtraction question requires work from ones to the left and recording each
borrow/calculation/result digit. For 815 - 349, its solution explicitly prints
`1 - 1 + 10 - 4 = 6`. The initial subtraction in that illustrated path has value zero. This is
stronger evidence than a hidden backend state; it does not imply that every valid solution method
must name zero. Direct regrouping to seven hundreds, ten tens and fifteen ones is a different path.

Adversarial review also withdraws the earlier claims that `10.2 + 1.1` and `23 * 14` were proven
false WithZero examples. Their specified column calculations supply numerical zero addends
(`0 + 1 = 1` and `2 + 0 = 2`). Whole operands/products alone did not cover the required mathematical
domain. The old three-mechanism/11-selection summary is not a confirmed-defect count. Do not remove
those labels or change their samplers merely because the underlying fields are named digits.

### Standard-to-task review: keep the visual models

The absence of a model label in the current five word-target permutations did not prove that their
models were optional. The canonical standard nodes, original target TODOs and implementation
contracts provide independent evidence:

| Family | Source and original intent | Disposition |
|---|---|---|
| Grade-5 fraction-product word problems, 5.NF.B.6 | The [official source](https://www.thecorestandards.org/Math/Content/5/NF/B/6/) allows visual fraction models or equations. Authoring commit `36f42e905d499090e65eacd29474f3483601258d` likewise planned an equation or model; implementation `6231e34bfe0f55a6b9f5abf8866c5d4fa54f6764` deliberately added the Solution model. | An equation-only realization could fit the source and original plan, but changing the current view remains a deliberate content choice. No model is removed in this checkpoint. |
| Grade-6 fraction-division word problems, 6.NS.A.1 | The [official examples](https://www.thecorestandards.org/Math/Content/6/NS/A/1/) combine visual fraction models and equations. Authoring commit `e703c6d54096a70632814515cd216424dd930659` explicitly requires an equation and a coherent supporting model; implementation `ea5c8604bea24227ebd27425e331290f4866e159` preserves it. | Retain the model. Removing it would change the authored competency realization rather than merely remove an arbitrary decoration. |

The Grade-6 example marker alone does not require both representations in every possible worksheet;
the stronger local requirement is the authored TODO and current checklist. The root is fully traced:
18 targets / 28 tuples / 69 selections across execution, interpretation, inverse explanation, model
construction, story creation and word solving. A model-construction sibling does not substitute for
model-supported word solving. Grade-5 partition/area siblings also belong to different source leaves.

No missing model label has been established solely from the presence of a Solution diagram. Adding
VisualArticulation would change the claimed learner action unless the question actually asks for
visual production. The model requirement must not be discarded simply because current matching
labels underdescribe the realization. Question and Solution evaluation remain independent.

A safer design candidate is to preserve the fraction/group models and test removing only redundant
numerical rulers from word-problem Solutions. That candidate needs a model-preservation probe;
neither removing an entire model nor hiding a zero tick is implemented here. Required-model tasks,
all target requirements, the outer Area allowlist and the range-policy exclusion remain unchanged.
SetTheory stays outside the proposed zero-specific positive list; no global gate expansion occurs.

Evidence is under `temp/zero-rule-corrections/`: baseline snapshots, notation preservation/adoption,
division tests, actual borrowing/column renderings and `standard-model-falsification.md`. The latter
records exact canonical standard nodes and historical commits; the earlier removal proposal is
withdrawn. These semantic truth repairs are separate from missing-dependency accounting.

### Verification and accounting

Full verification passes **885 suites / 7,143 tests** with `npm run test:coverage`, including every
generator threshold. Writing, decimal writing and standard division have 100% generator statement
and branch coverage; standard add/subtract has 97.36% / 97.14%, and its new helper has 100% coverage.
Types, labels, generator/view contracts and documentation checks pass (five external-fetch warnings).

The independent before/after catalog comparison preserves all **1,013 target IDs and complete label
sets, and all 1,213 matching tuples**, with no added, removed or migrated route. Selections change
**1,578 to 1,575** only because three false Grade-4 writing WithZero alternatives disappear. The
three surviving writer receipts change from `coefficient-nonzero` to boolean `false`; their labels
are unchanged. Exhaustive inference accounting changes **69 to 66** because the removed alternatives
had evaluated empty inference outputs. No pending/invalid inference, conflicts, invalid contexts,
contract errors or incomplete tuples remain in the audit.

Source missing requirements remain **63: 56 zero and seven sign across 56 selections**. Stored
findings remain **2,542 raw / 2,528 distinct**, with unchanged canonical stored evidence. No graph
policy retirement or missing-requirement closure is claimed for a correction to an already-present
but false annotation. The graph/evaluator policy hash is unchanged. Dataset regeneration and live
VQA wait for source/content readiness; this checkpoint does not rewrite stored labels or claim
that old artifacts are refreshed.

All seven target files, 15 dependency implementation files and 3,367 unowned baseline files are
byte-identical. All 189 pre-existing dirty paths, including unrelated README/DOCS changes, are
preserved. The only new source files are the standard add/subtract numerical guard and its tests.
`temp/zero-rule-corrections/final-verification.ts/json`, `preservation.mjs/json` and validation logs
record the exact independent assertions and their results.

## Two-step competency review (2026-10-29)

The user's latest annotations supersede the artifact-mode and algebra-domain-text proposals below.
One exercise competency is assessed independently from the question image and from the solution
image. Question judgement may solve or reason through the stated task; it receives no paired answer,
hidden generator metadata or previous verdict. A higher question-mode error rate remains measurable.
No exercise hint, mode-specific inference callback or automatic label completion is proposed.

Step 1 is implemented in the approved local changes that remain useful independently of zero policy:

- `parity-grouping` owns the collection size, equal-group size, remainder and parity. The existing
  parity view consumes this canonical relation. Preserve all old counts and their sampling law,
  including the singleton's 1/10 share among odd counts 1..19. Add no zero selector or zero label.
- `decimal-reading-relations` owns the source decimal and its three exact comparison values. The
  reading view derives names and presentation from those values; the two source-writing consumers
  retain their existing mathematics. Add no new zero profiles or labels.

The named payload contracts are `ParityGroupingProblem` and `DecimalReadingRelationProblem`.
Their existing `ViewTypeMap` entries migrate atomically with consumer adoption, avoiding temporary
union fallbacks. Other consumers keep their original contracts. New producer IDs change sample keys
and seeds; complete target-route successors and same-value render comparisons are acceptance gates.

Step 2 reviews zero applicability against actual targets before any zero-driven cleanup or view
split. Preserve the Area allowlist and range-policy exclusion, and retain conflict checks for asserted
labels. Outside the final qualification, an omitted zero label means not assessed; it never means
`NumbersWithoutZero`. Proposed qualification starts with arithmetic operations plus an integer
context and explicitly considers integer exponents, factorials, foundational intuitive mathematics
and target-backed set competencies. Integer literals alone do not establish a variable's domain.

Initial inventory: 154 normalized targets explicitly request zero polarity (7 with zero, 147 without).
45 have every current route outside the simple resolved arithmetic-operation/integer-number
combination. Those matching requirements must survive any cleanup. All four proposed division tasks
exist (20 distinct targets, 12 general and 16 quotient routes), but none requests zero polarity:
their 24 zero findings come from the broad automatic dependency. Formal SetTheory and Factorial
currently have no active targets; this does not authorize expanding the outer Area allowlist.

The earlier 63-gap acceptance remains the baseline. A narrowed obligation is a policy retirement,
not a labeling repair; a changed producer/view route is an explicit migration, not lost target
coverage. The division split remains approved subject to the target review; it is not part of Step 1.

### Step 1 acceptance and independent evaluation

Checkpoint commits are `cbdd7220` (named contracts and execution plan), `e07d9997` (parity),
`5d4ae2c6` (independent question/solution judgement), and `2e1a08f1` (decimal reading).

| Change | Matching and targets | Mathematics, rendering and sampling |
|---|---|---|
| Parity grouping | Both existing target/view routes migrate from `counting-basic` to `parity-grouping`. Nine other counting routes remain unchanged. | All 20 counts, the original single scalar draw and conditional probabilities remain. 640 direct probes preserve config/count/random continuation; 160 same-value question/solution render comparisons are identical. No singleton profile or balancing is added. |
| Decimal reading | The existing reading route migrates from `decimal-writing` to `decimal-reading-relations`. Both writing routes retain their producer and payload. | Source sampling and three comparison values are preserved for all 9,990 canonical decimals; 39,960 presentation comparisons preserve the four rotations. 768 raw and 768 direct writing probes preserve config/math/random continuation. Eight same-value question/solution render comparisons are identical. |
| Independent judgement | Matching, targets, generation and rendering are unchanged. The prompt and checklist change VQA cache identities. | Question mode reasons from its one question image; solution mode assesses its one solution image. Neither receives the other image or verdict. A mocked transport regression checks separate requests, retries, outcomes and cache records. No live Gemini evaluation or empirical error-rate measurement is claimed. |

Both migrated families pass 24 planned generation/replay checks each. New producer IDs intentionally
change sample keys, seeds and replay identities; preservation at an identical mathematical value and
render seed does not claim that newly seeded images remain identical. The old payloads are rejected
by the migrated views rather than supported through fallback unions. The decimal source sampler is
shared with writing without changing the existing writer configuration or zero profiles.

The final source audit still has **63 non-range requirements: 56 zero and seven sign, across 56
selections, eight backlog scopes and ten producers**. These structural changes close **zero** labeling requirements and
retire **zero** policy requirements. The graph and evaluator are unchanged. Full matching retains
all **1,013 targets / 1,213 tuples / 1,578 selections**, with exactly the three named producer-route
successors above. No target is removed or weakened. Stored-dataset findings remain separate from
this source result; regeneration waits for source/content readiness.

Final verification passes **884 suites / 7,119 tests** with `npm run test:coverage` and all generator
coverage thresholds. Types, label contracts, generator/view ownership/applicability and documentation
checks pass (five external-fetch warnings). All seven target files, 15 dependency implementation
files and 3,355 unowned baseline files are byte-identical. All 189 pre-existing dirty paths and the
unrelated README/DOCS content are preserved. The integration ownership test now names the new parity
producer and expressly rejects routing the old scalar producer to that grouping view.

### Step 2: target compatibility of the proposed zero boundary

The latest proposal exempts algebra, geometry, analysis and other fields: every involved Area must
be transitively below **Arithmetic or IntuitiveMathematics**. This would be a zero-specific
qualification; it does not change the evaluator's outer **Arithmetic / IntuitiveMathematics /
FormalMathematics** allowlist. The exhaustive comparison uses all 1,013 normalized targets and
1,578 resolved source selections after Step 1. Target-only labels and resolved generator/view Areas
are checked separately, because a producer can add an Area absent from the target conjunction.

Two different interpretations have materially different consequences:

| Interpretation | Compatibility with preserved targets | Counterfactual source accounting |
|---|---|---|
| Forbid asserting either zero descriptor whenever any Area falls outside the two roots | Incompatible: 31 explicit-zero targets lose every current route; 15 lose some routes. 71 of 246 distinct explicit-zero tuples are blocked (109 of 380 admitted selections). | Not an accepted repair or policy; no labels or routes have been removed. |
| Require automatic zero completeness only inside those two roots; retain truthful explicit zero declarations elsewhere | No matching or target loss from changing this annotation-only qualification. | 18 of 56 zero omissions become policy retirements; 38 zero plus seven sign requirements remain. These numbers are comparisons, not achieved closure. |

The authored target conjunctions already contain **21** conflicts with a literal ban: 17 elementary
equation targets, three Kindergarten numeral-writing targets, and the zero-opposite target. Resolved
routes expose additional conflicts through producer/view Areas. In the pinned ontology,
`DigitNotation`, `SignNotation`, `Equation`, `ArithmeticExpression` and `OrderOfOperations` have
FormalMathematics ancestry. Thus the field test rejects writing the numeral **0**, interpreting **0
as its own opposite**, and several ordinary equation/power tasks. These are actual ontology
memberships, not an algebra-domain inference from a visible integer constant.

The field test also retains all **24** general fraction-division zero findings while excluding **15**
Grade-6 numerical power selections. It therefore does not, by itself, express the intended
integer-arithmetic competency boundary. The earlier operation-plus-IntegerNumbers candidate has
the opposite problem of admitting three structural algebra cases through their integer literals.
Those literals do not establish the variables' number domain; structural algebra needs an explicit
exemption from automatic zero completeness.

Additional target evidence constrains the next refinement:

- **154 targets explicitly use zero polarity** (seven WithZero, 147 WithoutZero). The 45 entirely
  outside the simple resolved operation/integer-number combination include counting, writing,
  comparison, collection division and the two explicit zero concepts. A narrower automatic rule
  cannot justify deleting their matching capabilities or mathematical restrictions.
- Integer exponents are role-specific. Four numerical-power targets resolve to 15 selections with
  `RationalNumbers + IntegerExponent`, not `IntegerNumbers`. A future qualifying exponent/factorial
  branch must identify the relevant integer role rather than match names beginning with `Integer`.
  There are 12 active exponentiation targets and no factorial targets.
- Ten intuitive collection targets use SetComparison, UnionOfCollections or PartitionOfCollections;
  all explicitly request WithoutZero. Formal SetTheory has no active targets and stays outside the
  outer Area allowlist. Expanding an entire foundational root would also reintroduce parity and
  elapsed-time obligations, so such an expansion is not a neutral exception.
- The four division task families have 20 distinct active targets and 28 routes (12 general, 16
  quotient), but **none explicitly requests either zero descriptor**. The 24 general selections need
  no additional view leaves solely to preserve zero-specific target coverage. Reassess the approved
  split after the applicability decision rather than implementing it to satisfy the old broad rule.

**Current decision boundary:** the literal field ban is incompatible with target preservation.
Do not implement it, remove asserted labels, or silently exempt notation from its actual field
membership. The next policy decision must distinguish automatic completeness from an assertion
ban and settle whether foundational notation/power contexts need explicit positive exceptions or
an ontology correction. Algebra, geometry and analysis must not acquire automatic zero obligations
through incidental numeric constants. Any approved qualification must retain the outer allowlist,
explicit target routes, assertion-conflict checks and range-policy exclusion. Record each retired
subject separately from annotation repairs. No zero-policy change has been applied in this checkpoint.

### Review of the 31 incompatible explicit-zero targets

The user requested this review before choosing a zero-policy change. It covers the **31 targets
that would lose every route under a literal ban**, not 31 current dependency omissions. They already
match and have their requested zero annotations. The further 15 targets with partially blocked
routes are a separate follow-up; no policy or target changes are made by this review.

**Recommendation: preserve all 31 explicit target requirements and their matching capabilities.**
The review found **29 truthful WithoutZero restrictions and two explicit WithZero competencies**.
An automatic-completeness exemption can coexist with these declarations. The ontology's zero
Scopes describe whether the numerical value zero participates; they do not say that every exercise
must teach zero, or that a numeral must contain/lack the glyph `0`. Thus `20` is a positive value,
whereas a zero remainder or a decomposition part equal to zero is a participating numerical zero.

| Reviewed group | Targets | Why the proposed field ban rejects them | Evidence and recommended disposition |
|---|---:|---|---|
| Arithmetic equations and known-fact derivations | 22 | `Equation` belongs to FormalMathematics: 17 targets request it directly; five acquire it from their producer. | Positive operands, determined unknowns, results and required intermediate values support WithoutZero. Preserve the restrictions. Grade-4 letter-equation formalization is early algebraic thinking and can be exempt from mandatory completeness without losing its explicit restriction. |
| Partial-quotient division | 4 | Resolved `ImperfectDivisibility` belongs to NumberTheory. | Divisors, quotient chunks, products and final/intermediate remainders are positive. Preserve the nonzero-remainder slice. These routes already fall outside the unchanged outer graph allowlist; their explicit matching restrictions remain valid. |
| Kindergarten numeral writing | 3 | Authored `DigitNotation` belongs to FormalMathematics. | Two variants generate positive values 1..10 and 1..20; the third generates exactly 0. Preserve both writing views and all three numeric domains. A zero glyph in 10/20 does not make their value zero. |
| Kindergarten decomposition | 1 | The producer adds formal `NumberNotation`. | Each supported split has two nonempty parts, such as `5 = 1 + 4` and `5 = 2 + 3`. WithoutZero distinguishes these from the empty-part/additive-identity case `5 = 0 + 5`. Preserve it. |
| Zero as its own opposite | 1 | Authored `SignNotation` belongs to FormalMathematics, even though `Zero` belongs to Arithmetic. | The numeric fixed point and its opposite are exactly 0 at the same axis position. Zero is the competency's subject; sign notation is meaningful evidence. Preserve the target and its WithZero annotation. |
| **Total** | **31** | **21 conflicts already occur in the authored target; ten appear only after producer/view resolution.** | **No false zero annotation or unsupported domain restriction was found in this reviewed inventory.** |

The 17 directly requested equations need a pedagogical distinction. Grade-1/3 missing-number
tasks such as `17 + □ = 18`, `8 − □ = 4` and `3 ÷ □ = 3` have determined positive answers; no
unconstrained variable domain is assumed. The known-fact task connects `3 × 2 = 6` with
`6 ÷ 3 = ?`. Grade-4 story formalization explicitly introduces `n`, for example
`(29 × 50) − 39 = n`, whose positive intermediate is 1450 and answer 1411. That is an early
algebraic activity; its truthful positive-number restriction does not justify requiring zero
analysis for every algebraic task. It also differs from a free expression such as `3 + x`, whose
literal does not determine x's sign or whether x can be zero.

The producers enforce these claims before rendering. The pair generator's zero-absence branch
constructs positive operands/results, including a positive difference for subtraction. Known facts
use factors 2..9. Grade-4 stories validate every operand, intermediate and answer against their
positive minimum. The division profile requires positive final remainder and positive chunks;
remaining intermediate remainders are that final remainder plus unsubtracted positive products.
The decomposition producer constructs parts from 1 through half the positive whole. These are
construction proofs over supported outputs; the examples above illustrate them rather than
substitute for them.

For numeral writing, the WithZero variant is the singleton **value 0**, not a request to sample any
value from 0 through 20. Its standard-writing question represents an empty collection and asks for
the numeral; the solution writes `0`. The zero-opposite question instead asks why reflection fixes
the origin, and its solution explains `−0 = 0`. Its signed rational axis also genuinely supports
the existing negative/rational context. Neither case should lose zero classification merely
because its notation Area is formal. Current inclusive bounds are described here without any
range-policy change.

All exact permutations are listed below. `Without` means NumbersWithoutZero; `With` means
NumbersWithZero. The operation column describes the requested conjunction, not an imposed order
of operations for mixed story targets.

| Exact target ID | Zero | Competency variant | Blocking Area |
|---|---|---|---|
| `1.OA.D.8-unknown-number~e016e02b` | Without | Addition; formalize/determine missing number | Equation |
| `1.OA.D.8-unknown-number~51a0f301` | Without | Subtraction; formalize/determine missing number | Equation |
| `1.OA.D.8-unknown-operand~5c8b4082` | Without | Addition; recover missing input | Equation |
| `1.OA.D.8-unknown-operand~0e335fbe` | Without | Subtraction; recover missing input | Equation |
| `3.OA.A.4-unknown-multiplication-division~ce0f22ff` | Without | Multiplication; recover missing factor | Equation |
| `3.OA.A.4-unknown-multiplication-division~782524bc` | Without | Division; recover missing input | Equation |
| `3.OA.B.5-multiplication-known-fact-properties~78d53767` | Without | Commutative multiplication derivation | Equation, added by producer |
| `3.OA.B.5-multiplication-known-fact-properties~9604650c` | Without | Associative multiplication derivation | Equation, added by producer |
| `3.OA.B.6-division-as-unknown-factor~9a09589d` | Without | Interpret division through unknown-factor multiplication | Equation |
| `3.OA.C.7-multiplication-known-fact-fluency~b3ee4d2c` | Without | Derive multiplication facts | Equation, added by producer |
| `3.OA.C.7-division-known-fact-fluency~24a2d345` | Without | Derive division facts | Equation, added by producer |
| `3.NBT.A.3-one-digit-times-multiple-of-ten~a0353fc0` | Without | Multiply using a related factor-of-ten fact | Equation, added by producer |
| `4.OA.A.3-multistep-letter-equations~11c59444` | Without | Addition story; formalize with a letter | Equation |
| `4.OA.A.3-multistep-letter-equations~51db4054` | Without | Subtraction story; formalize with a letter | Equation |
| `4.OA.A.3-multistep-letter-equations~0faaeac6` | Without | Multiplication story; formalize with a letter | Equation |
| `4.OA.A.3-multistep-letter-equations~f033378d` | Without | Division story; formalize with a letter | Equation |
| `4.OA.A.3-multistep-letter-equations~deb0b7da` | Without | Addition + subtraction story | Equation |
| `4.OA.A.3-multistep-letter-equations~387f086c` | Without | Addition + multiplication story | Equation |
| `4.OA.A.3-multistep-letter-equations~b5bcba3f` | Without | Addition + division story | Equation |
| `4.OA.A.3-multistep-letter-equations~38d3ce84` | Without | Subtraction + multiplication story | Equation |
| `4.OA.A.3-multistep-letter-equations~b8304735` | Without | Subtraction + division story | Equation |
| `4.OA.A.3-multistep-letter-equations~9c3feebd` | Without | Multiplication + division story | Equation |
| `4.NBT.B.6-multi-digit-division~c6e9d8a7` | Without | One-digit dividend/divisor; partial quotients and remainder | ImperfectDivisibility, resolved profile |
| `4.NBT.B.6-multi-digit-division~817c2ec3` | Without | Two-digit dividend, one-digit divisor; same method | ImperfectDivisibility, resolved profile |
| `4.NBT.B.6-multi-digit-division~c6e038d5` | Without | Three-digit dividend, one-digit divisor; same method | ImperfectDivisibility, resolved profile |
| `4.NBT.B.6-multi-digit-division~de7008db` | Without | Four-digit dividend, one-digit divisor; same method | ImperfectDivisibility, resolved profile |
| `6.NS.C.6a-zero-opposite~176c0409` | With | Explain why zero is its own opposite | SignNotation |
| `K.CC.A.3-write-numerals~f1976481` | Without | Write the numeral for a positive value 1..10 | DigitNotation |
| `K.CC.A.3-write-numerals~dc15b9b6` | Without | Write the numeral for a positive value 1..20 | DigitNotation |
| `K.CC.A.3-write-numerals~71492382` | With | Write the numeral for the value 0 | DigitNotation |
| `K.OA.A.3-decompose~fc7d71ed` | Without | Decompose a positive whole into two nonempty parts | NumberNotation, added by producer |

The review establishes a mismatch between the proposed **blanket ban** and current competencies;
it does not establish that Equation or notation's formal ancestry is erroneous. Moving every
equation into Arithmetic would affect genuine algebraic equations too. Likewise, the standards
being broader than these positive slices is not authorization to rewrite their targets. Preserve
all explicit matching routes while refining which contexts **must** declare zero. Outside the
eventual qualification, omission remains not assessed, never WithoutZero by implication.

The tested predicate uses the same positive-branch interpretation as the agreed outer allowlist:
each Area must belong to at least one allowed root. It does not ban every Area that also has another
field ancestor. CommutativeLaw and AssociativeLaw genuinely belong to both Arithmetic and Algebra;
they qualify through Arithmetic. A stricter prohibition on any Algebra ancestry would be a different
test with additional consequences, not the 31-target result reported here. An exercise's domain
cannot be established solely by the presence of one shared property-law or notation descriptor.

The recommended next policy discussion is therefore about mandatory completeness and the intended
status of elementary equations/notation, not deleting these 31 target requirements. Retain the
algebra/geometry/analysis exemption intention; the proposed structural test needs to express it
without treating every formal representation as an excluded mathematical domain. No exception list,
ontology correction, asserted-label cleanup or zero-policy change is implemented by this review.
Source findings remain **63**, including the seven separately unresolved sign findings. Question
and solution judgement remain independent and may reason through their own visible task.

Evidence: `temp/two-step-competency/31-target-review/{equations,foundations,resolved-only}.md`,
the equation and foundational configuration probes, and the exhaustive field-gate inventory.
The foundational review's 108 focused existing tests pass. No dataset regeneration or live VQA
call was needed for this source/target analysis.

### Earlier zero-only complexity: conditional cleanup backlog

Cleanup follows the final applicability decision, not the declaration of a possible policy. A
target-capable zero profile remains protected whenever existing zero targets need its restrictions.
The two decimal-writing routes intersect **none** of the 154 explicit-zero targets and are the first
reviewed cleanup candidate. Removing their zero-only profile would retain both routes and complete
mathematical support, reducing three writer selections to two. It would restore the raw name-writing
sampler: the original zero-presence mixture is 0.6724/0.3276 and precision mixture 12%/12%/76%.
Numeral-writing probes preserve 128/128 seeded payloads/random continuations; name-writing restores
the original unconditioned sampler and changes 63/128 sampled payloads. This is a disclosed sampling
change, not a metadata-only edit. Neither the cleanup nor those sampling changes are implemented.

Other non-target-protected decimal comparison, expanded-form, scaling and rounding profiles need
separate sampler/support and applicability reviews. Do not broadly delete existing zero labels,
their tests or inference rules. Artifact-specific annotations and algebra-domain hints are withdrawn;
question and solution judgement remains independent. Structural algebra's seven remaining **sign**
findings require their own applicability review; narrowing zero does not close them.

Reproducible local evidence is under `temp/two-step-competency/`: `parity/`, `decimal/`,
`phase1-audit/`, `zero-target-review.ts/json/md`, and `zero-field-gate.ts/json`. The target/gate
comparisons are exhaustive over current targets and admitted configurations. Seeded mathematical,
random-continuation and render probes supplement those comparisons; they are not represented as
exhaustive random-stream proof.

## Autonomous work and decisions requiring input (2026-10-29)

The user requested an executable split of the remaining backlog and continued autonomous
implementation. The starting audit is **263 requirements across 22 scopes**, at `a03dbddb`.
The previous deferral list combined engineering work with actual changes to the agreed scope.
It is superseded by this classification; difficulty or a new local algorithm is not a user decision.

The pinned ontology already settles the evidence rules: ONT-E1 permits accessible and necessarily
required evidence, ONT-E4 requires absence over the involved domain, and ONT-E5 allows multiple
evidenced descriptors together. A displayed numerical origin counts; hidden metadata does not.
Proper and improper fractions can coexist in one artifact. There is no outstanding vote on
whether magnitude is exclusively about the primary input, or whether every fraction must have
the same magnitude. Engineering must prove each asserted presence from actual required evidence.

### Exclusive starting allocation after ownership review

**216 requirements are autonomous engineering/evidence work; 47 are input-dependent.** The
initial provisional allocation was 231/32. Concrete ownership review identifies the rare splits,
while independent evidence review recovers the name-writing case and seven integer-literal
presence declarations as autonomous. These transfers do not close or introduce any gap.
Most binary zero repairs remain autonomous. The
input-dependent algebra count is 14 sign/zero requirements; integer-literal presence does not
establish the unbound variables' domain or restrictions. If
subsequent evidence proves an independent repair, transfer that requirement with audit lineage.

| Existing owner | Autonomous | Input-dependent | Autonomous work / decision dependency |
|---|---:|---:|---|
| RB-A1-D1: unspecified operand widths | 8 | 0 | Constant-size conditioning and safe-integer arithmetic; preserve bounded requests. |
| RB-A2-D1: binary zero ownership | 61 | 5 | Declare ordinary positive branches; retain the five number-line variants for Q-SPLIT-AXES. |
| RB-A3-D2: writing zero | 3 | 1 | Coefficient profiles are engineering; the origin requires Q-SPLIT-AXES. |
| RB-A6-D1: judgment/estimation | 5 | 0 | Joint mathematical/proposal profiles using the already settled necessary-evidence rule. |
| RB-A7-D1: parity grouping | 0 | 2 | Q-SPLIT-PARITY; preserve singleton/even/odd support. |
| RB-A9-D1: place-value/rounding zero | 19 | 0 | Joint flag/endpoint availability and current zero-selector migration. |
| RB-A9-D2: place-value widths | 4 | 0 | Joint compatibility and direct/planned fallback migration. |
| RB-A10-D1: algorithms | 10 | 0 | Define and constrain the actual visible/required procedure trace. |
| RB-D1-D1: algebra | 21 | 14 | Numerical profiles and seven integer-literal presence claims are engineering; 14 variable sign/zero findings depend on Q-DOMAIN. |
| RB-D2-D1: powers | 10 | 0 | Ordinary sign/zero profiles; preserve the single/mixed structure contract and visible/required values. |
| RB-F1-D1: decimal writing | 1 | 2 | The distinct name-writing family is autonomous; reading and numeral-writing share the unresolved projection boundary in Q-SPLIT-DECIMAL. |
| RB-F2-D1: decimal comparison/arithmetic | 4 | 0 | Condition the existing joint sampler/trace rather than independent digits. |
| RB-F3-D1: fraction arithmetic/benchmarks | 21 | 0 | Existing proper operands/components and finite conditioned profiles; mixed descriptors are allowed. |
| RB-F4-D1: division zero | 17 | 15 | Quotient numeric profiles are engineering; 12 shared-model selections need Q-SPLIT-DIVISION and three stories need Q-ARTIFACT. |
| RB-F4-D2: division magnitude | 19 | 0 | Condition original fractions and preserve carefully repaired aliases/fallbacks. |
| RB-F4-D3: whole-sharing kind | 1 | 0 | Preserve original routing through a joint choice migration. |
| RB-F7-D1: product magnitude | 3 | 0 | Match evidenced multiplier magnitudes; retain mixed-number routing. |
| RB-F7-D2: product-story zero | 0 | 2 | Q-ARTIFACT. |
| RB-F8-D1: rational axes | 4 | 0 | Every fractional axis shows a proper step 1/d; other improper ticks do not invalidate that claim. |
| RB-F9-D2: contextual zero | 2 | 0 | Review actual reference text and then constrain the corresponding profiles. |
| RB-M2-D1: unrestricted clock minutes | 3 | 0 | Migrate precision/zero/five-minute choices together. |
| RB-M3-D1: elapsed/interval time | 0 | 6 | Q-ARTIFACT. |
| **Total** | **216** | **47** | Separate reasoning content defect is outside these 263 requirements. |

### Concrete questions for the user

The questions below are the historical pre-review proposals. Their current status is governed by
the [two-step competency review](#two-step-competency-review-2026-10-29): artifact-mode annotations
and algebra-domain hints are withdrawn, parity and decimal reading are implemented, and the
division split is approved but conditional on the zero-applicability review. The Area allowlist,
range-policy exclusion, target preservation, no adapters and no automatic completion remain fixed.

**Q-ARTIFACT — May the annotation contract receive artifact mode before generation, so a question
and its solution can carry different justified zero annotations?**

- **Affected:** 11 baseline requirements: two product-story selections, three general fraction-division
  stories, and six elapsed/interval-time selections. Example: the question has positive quantities,
  while its solution adds a model origin 0 or the intermediate time 2:00.
- **Recommendation:** allow a narrowly specified pre-generation mode context. Keep matching unchanged;
  declarations remain explicit and deterministic, with no generated-payload inspection, graph completion
  or randomness. Identity/replay and static readiness would validate both modes independently.
- **Alternative:** retain the current config-only/shared-annotation contract and keep these gaps open
  until a separately approved content change makes the evidence consistent across both images.
- **Why input is needed:** the agreed `infer(config)` design currently has no artifact-mode input.
  This is a change to that accepted contract, not an ontology ambiguity about whether displayed zero counts.

**Q-DOMAIN — May the affected symbolic algebra exercises state their intended variable domain and
any relevant sign/zero restrictions explicitly, instead of relying on hidden generator metadata?**

- **Affected:** 14 sign/zero omissions across seven symbolic contexts. Their number-kind omissions
  are repaired through visible integer literals, without claiming a domain for x. The tasks are the six
  `6.EE.A.2b-identify-expression-parts` permutations ending `1e4efe3a`, `23730034`, `2757a785`,
  `5b9920c0`, `a8e2818d`, `ca60b333`, plus `6.EE.A.2b-interpret-subexpressions~8c63bf94`.
- **Example:** `3+x` does not expose the payload's declared rational domain or constrain x away from
  zero/negative values. Explicit negative/zero literals can prove presence; their absence cannot
  establish a hidden restriction on an unbound variable.
- **Recommendation:** permit a small explicit statement of the existing intended domain, with concrete
  profile text reviewed before changing exercises. Preserve target conjunctions and supported mathematical
  cases; do not silently pick a narrower domain just to satisfy a label.
- **Alternative:** preserve current rendering and retain these input-dependent findings. The independent
  numeric-substitution profiles remain autonomous.
- **Why input is needed:** visible domain/restriction text changes the content under the current rendering
  preservation constraint. ONT-E1 already rules out asserting the hidden metadata as evidence.

**Q-REASONING — May the known reasoning-view correctness defect be repaired despite the rendering
preservation constraint?**

**[APPROVED AND IMPLEMENTED]** The later explicit reasoning repair authorization and acceptance
are recorded at the top of this plan. The following bullets preserve the original decision context.

- **Affected:** RB-A3-D3, a separate content defect with zero current dependency requirements.
  The recorded bounded example produces `23+32+45=100` but the reasoning projection introduces 200.
- **Recommendation:** authorize a bounded correctness repair and its target/claim tests, retaining the
  layout and target coverage. A concrete patch can then be prepared; no scope disposition is assumed.
- **Alternative:** retain the defect as explicitly unresolved. It continues to block dataset readiness.

**Q-SPLIT-AXES — Approve two small reference-frame producers for arithmetic number lines and
whole-number marking, reusing the existing mathematical engines and renderers?**

- **Affected:** six current requirements: five arithmetic width selections under
  `2.MD.B.6-number-line-arithmetic~1f825b34` and `~234144c4`, plus
  `2.MD.B.6-number-line-representation~5cfb1e4b`.
- **Recommendation:** make the numerical origin part of a canonical reference-frame payload owned
  by proposed `arithmetic-number-line-relations` and `whole-number-line-values` producers. Narrow
  the two existing number-line consumers to those contracts; retain
  the ordinary binary and writing producers for their other consumers. Origin zero then has one
  positive owner. Reuse the current arithmetic/value samplers and unchanged layouts.
- **Why input is needed:** the user reserves rare generator/view splits for confirmation. Adding a
  view invariant today duplicates the compatible producer's zero capability (SPEC-8/SPEC-11).
  The autonomous binary repair already closes 69 ordinary-view requirements and leaves only these
  five arithmetic selections; the writing coefficient repair leaves only its one origin selection.

**Q-SPLIT-PARITY — Approve a dedicated canonical parity-grouping producer instead of adapting the
shared scalar counting producer?**

- **Affected:** two current requirements, `2.OA.C.3-object-group-parity~d636d951` and `~f27b02b3`,
  through `counting-objects-parity`.
- **Recommendation:** expose total, pair count and remainder in a mathematical grouping payload.
  Use a proposed `parity-grouping` producer and keep the existing view ID.
  Select singleton/even/larger-odd support before generation, retaining every old count. The existing
  parity renderer consumes that payload. Count 1 exposes pair count 0, even counts expose remainder 0,
  and larger odd counts have neither; oddness alone does not establish zero absence.
- **Why input is needed:** this is a rare producer/type split, not a question about the meaning of zero.
  Scalar counting's existing zero owner cannot safely describe all grouping components, and view
  inference cannot inspect another owner's configuration or a generated payload.

**Q-SPLIT-DIVISION — Approve four general-division-only view leaves, with the existing shared leaf
IDs retained for quotient models?**

- **Affected:** 24 current zero requirements descended from 12 baseline general-division selections.
  The four leaves are execution, interpretation, inverse explanation and story creation. Each has
  three old general-generator target tuples, now proper/improper variants, and four quotient tuples;
  there are 20 distinct target IDs across these leaves.
- **Recommendation:** give each general-only leaf its invariant evidenced origin-zero claim and
  reuse its current core/layout. Narrow the original leaf's accepted payload to quotient models,
  which now have complete producer-owned numeric profiles. Preserve all 12 general and 16 quotient
  target/task routes through an explicit migration map. The construction leaf is already separate;
  the word-problem leaf belongs to Q-ARTIFACT instead.
- **Why input is needed:** a conditional invariant on the current union still overlaps quotient
  producer ownership statically. Existing configuration inference cannot bypass that rule. A new
  conditional cross-role ownership contract would be a broader architectural alternative.

| Existing ID retained for quotient models | Proposed general-only ID | General target suffixes migrated |
|---|---|---|
| `fractions-division-execution` | `fractions-general-division-execution` | `064ac4c6`, `72b2ca86`, `cda9b2f2` |
| `fractions-division-interpretation` | `fractions-general-division-interpretation` | `34d90295`, `4d864771`, `9e277231` |
| `fractions-division-inverse-explanation` | `fractions-general-division-inverse-explanation` | `51fbbd3a`, `572c5cfa`, `aa5b012e` |
| `fractions-division-story-creation` | `fractions-general-division-story-creation` | `45259c35`, `71f3fc19`, `ca219375` |

**Q-SPLIT-DECIMAL — Approve a separate decimal-reading relation producer for the existing
multiple-choice reading view, retaining the current producer for the two writing views?**

- **Affected:** two current requirements: decimal reading `~d058a881` and numeral writing
  `~8cee5f30` under `5.NBT.A.3a`. Number-name writing `~dda779d5` is already repaired through its
  distinct existing `NumberNameNotation` configuration.
- **Recommendation:** expose the reading source and its three alternative values canonically, then
  partition those mathematical relations by their complete zero evidence. The two writing views
  keep their source-only mathematical contract; extend the existing name-writing coefficient
  profiles to numeral writing after separating the reading relation. Reuse the
  same alternative-value formula and renderers; retain every original source/alternative set.
  A proposed `decimal-reading-relations` producer can own that relation while `decimal-writing`
  retains the two source-writing consumers.
- **Counterexample:** source `5.199` has no zero coefficient, but the reading alternatives include
  `5.209`; the numeral-writing task has no such alternative. Reading and numeral-writing currently share
  the same `DecimalNotation` configuration, so a common source-only absence declaration is unsafe.
- **Why input is needed:** full closure requires a rare producer/type boundary split, or a separately
  designed cross-owner annotation context. A source-zero profile alone would leave residual gaps;
  declaring its possible outputs is not proof that every configuration is complete.

The four split proposals are independent confirmations. For each, the alternative is to retain
the affected gaps and current module boundaries. Approval would authorize a separate three-stage
contract/migration/acceptance batch, with exact target-route successors, complete mathematical
support, matching review, unchanged same-math rendering, and replay/cache identity updates. New
IDs change sample keys and seeds, as in the earlier approved measurement split. No split has been
implemented here, and none changes the Area allowlist, graph policy or range-policy exclusion.

### Execution order and acceptance

Start with unspecified widths, clock precision, single-power profiles, decimal inequality profiles
and the proper step on rational axes. Continue with the joint place-value/rounding migrations and
fraction evidence/profile repairs. Treat the remaining autonomous rows as queued engineering,
not as requests awaiting user approval. A design may reveal a genuinely new content or contract
choice; record the precise dependency and continue independent work.

Each checkpoint must retain target coverage, validate both configuration paths, prove old mathematical
support and any conditional probabilities claimed, reconcile original versus inherited gaps, and commit
on this branch. The graph/evaluator stays annotation-only. Source closures still do not repair stored
dataset rows; regeneration and VQA wait for all required source/content decisions and implementations.

### Autonomous repair acceptance

The refined autonomous allocation is implemented. **216 starting requirements and 12 subsequently
exposed requirements close through verified repairs.** Profile refinement exposes 28 requirements
in total, so **263 − 228 + 28 = 63** remain across 56 selections and eight dependency owners.
The 16 still-open inherited requirements are 12 additional shared-division model variants, three
division-story variants and one product-story variant. None is hidden or counted as a repair.
There are no policy retirements, reopened requirements or new policy requirements in this run.

| Owner / checkpoint | Verified closures, including inherited | Exposed requirements | Commit(s) |
|---|---:|---:|---|
| Unspecified safe-integer operand widths | 8 | 8 zero | `57d469ac` |
| Ordinary binary zero absence | 69 | 0 | `f9380116` |
| Large-number writing coefficients | 3 | 0 | `edab9e66`, `d9ef1e4c`, `67b30287` |
| Decimal name-writing coefficients | 1 | 0 | `63a5c983` |
| Place-value widths and coefficient zero | 23 | 4 zero | `5fceb4c3`, `c33486ef`, `3a3479e8` |
| Integer rounding endpoints | 4 | 0 | `274cfea1` |
| Single and mixed numerical powers | 10 | 0 | `b7d5d60d`, `f07456c2` |
| Clock precision and zero minutes | 3 | 0 | `7a8d9a8f` |
| Rational-axis proper step | 4 | 0 | `ef95f09b` |
| Decimal comparison profiles | 2 | 0 | `88af4e28` |
| Fraction-product magnitude | 3 | 1 zero | `0925b817` |
| Fraction arithmetic and benchmarks | 21 | 0 | `45f9ea24` |
| General fraction-division magnitude | 18 | 15 zero | `603eac14`, `072ce50f` |
| Whole-sharing kind and quotient numeric profiles | 19 | 0 | `1496ba77`, `f8cdb523` |
| Visible numerical algebra frames | 14 | 0 | `31f646fe` |
| Symbolic-frame integer literals | 7 | 0 | `0f08912c` |
| Decimal unit-count arithmetic | 2 | 0 | `25cf6253` |
| Multiplication row invariants | 2 | 0 | `334d61ef` |
| Decimal algorithm zero trace | 2 | 0 | `d5b93f0f` |
| Integer division zero traces | 6 | 0 | `bf0fec38` |
| Directed rational contexts | 2 | 0 | `9d830533` |
| Canonical equation claims | 1 | 0 | `1a43aef4` |
| Canonical estimation proposals | 4 | 0 | `83a51a3b` |
| **Total** | **228** | **28** | **63 outstanding** |

Two small schema extensions support ordinary declarations. `2eef813a` lets an explicitly opted-in
alternative realize a broad request through equal or more-specific descriptors; unmarked fields
retain exact-request behavior. `48839faa` lets direct resolvers read only declared labels selected
by prior fields, as planned resolution already does. Neither changes target requests, fallback
scoring, undeclared context, inference independence or the matching direction. Their unit tests
cover contradictory requests, prior-versus-later context, entropy and legacy behavior. Deterministic
owner resolvers use the existing exact-identity proof registry; copied metadata does not certify
another function. Clock, place-value, rounding and writing proofs establish each finite admitted
binding without randomness, payload access or graph-driven completion.

The mathematical repairs retain every old supported case. Unspecified binary bounds use constant-size
conditioning and safe integer arithmetic instead of an arbitrary cap. Fraction magnitude declarations
use an actual proper/improper operand or component; another fraction of the opposite class does not
invalidate a presence claim. Clock precision, rounding endpoints and place-value widths/coefficients
are joint feasibility problems. Place-value retains original explicit result-zero intent separately,
so a broad subtraction does not silently gain equality. The large-number writing rank/count sampler
partitions the old uniform integer domain, including singleton boundaries and scalar zero support;
tighter and unspecified bounds retain their legacy defaults.

The seven symbolic frames already display integral constants or coefficients, so their canonical
relation bundles now declare `IntegerNumbers`. This is a presence claim about those visible objects,
not a restriction on x. Original `RationalNumbers` requests retain their exact rational routes;
successful direct requests preserve configuration, payload and random continuation. No operand-count
or width descriptor is added, and the digit rule gains no obligation. The 14 unknown variable
sign/zero contexts remain Q-DOMAIN. Structural identification of an expression does not itself ask
the learner to evaluate every variable assignment or state its admissible domain.

Decimal name-writing has a distinct existing notation family, so it receives ordinary source-zero
profiles without a split. All 10,080 original raw draw paths (9,990 decimals, including duplicate
hundredths weights) survive, with conditional masses 0.6724/0.3276. Unused fractional padding does
not count as an active coefficient. The two shared `DecimalNotation` consumers retain an explicit
legacy profile and their old payload/random behavior. Reading additionally requires that generator
family, so a new broad request cannot route a name-writing absence profile into zero-bearing reading
alternatives. This is a compatibility guarantee, not a claim that zero-free reading is impossible.

Procedure annotations cover required work under ONT-E1, even when question mode leaves that work
blank. They exclude hidden initialization flags. In decimal subtraction, `31.1 − 11.2 = 19.9`
depletes the ones column to zero before replenishing it; the profile includes that required quantity.
Integer division covers quotient places, actual partial dividends/products/remainders and explicit
decomposition coefficients. A partial-quotient magnitude such as 200 is positive; its zero glyphs alone
do not establish extra zero coefficients unless that model decomposes them. Multiplication's displayed
shifted row or explicit zero place-shift supplies its invariant evidence. Signed-context metadata,
conversely, does not establish a displayed zero datum: the two directed-pair cases declare absence.

Equation judgment and estimation keep their dedicated producers and extend their canonical
mathematical relations with a claimed value/proposal. Truth and plausibility remain consumer
judgments; generators add no learner action or answer prose. Strict consumers validate the required
numeric fields and reuse the same layouts. This surgical contract extension uses IMPL-G6/IMPL-G8;
it needs no module split, cross-owner inference context, adapter or completion mechanism.
All old expression/proposal cases survive, with per-value question/solution rendering comparisons.

Sampling changes are explicit. Ordinary profiles change mixtures and seeded outcomes. Joint equation
profiles also let broad targets select already supported zero cases; explicit absence constrains the
claim as well as operands/result. Estimation weights the old operand hierarchy and exact reachable
proposal orbits. Its proposal weights use a uniform unsigned-32 seed reference measure, not a claim
about frequencies of deterministic sample-key hashes; moving proposals into generation changes their
old correlation with presentation seeds. This is a recorded sampling migration, not a balancing goal.
Finite arithmetic pool proofs retain overlapping draw weights where applicable. Rejection samplers
retain the original conditional law given success and return `null` on bounded exhaustion for the
existing pipeline retry. Stress tests supplement support proofs; they are not exhaustive seed proofs
or an unproved guarantee that retry exhaustion is negligible.

Safe-integer conditional probabilities describe the mathematical integer domain. The existing PRNG
has a finite 32-bit state, so these proofs do not assert exhaustive reachability of every integer or
preservation of the old seed orbit at `Number.MAX_SAFE_INTEGER`. Bounded and legacy-path entropy
comparisons are reported separately from the accepted profile/seed migration.

The final matching comparison retains **all 1,013 targets and all 1,213 tuples**, with no added tuple.
Admitted selections increase **1,455 → 1,578** through explicit profiles. All seven target files,
the graph/evaluator, Area allowlist, integer qualification and range-policy exclusion are unchanged.
The final report has zero conflicts, invalid contexts, contract errors, incomplete enumerations or
pending/invalid inference. A changed audit implementation identity reflects source/resolver changes,
not a graph-policy revision. Source readiness is still blocked by the 63 requirements below and
Q-REASONING; no canonical regeneration, stored-label rewrite or VQA has been run.

| Approval topic | Current requirements | Owner(s) |
|---|---:|---|
| Q-ARTIFACT | 15 | Product stories 3, division stories 6, elapsed/interval time 6 |
| Q-DOMAIN | 14 | Seven symbolic algebra contexts × sign/zero |
| Q-SPLIT-AXES | 6 | Arithmetic number lines 5, whole-number marking 1 |
| Q-SPLIT-PARITY | 2 | Parity grouping |
| Q-SPLIT-DIVISION | 24 | Four shared general-division model tasks |
| Q-SPLIT-DECIMAL | 2 | Shared decimal reading/numeral-writing projections |
| **Total input-dependent** | **63** | **No autonomous repair remains queued** |

Q-REASONING is a separate correctness approval with zero dependency requirements. Approval does not
close any of these gaps: the approved contract/migration must be implemented and verified first.
Stored findings remain **2,542 raw / 2,528 distinct** across 1,282 affected samples; the snapshot has
2,808 image rows at the same stored generation. Current counts and cumulative lineage are maintained in the
[progress ledger](label-dependency-progress.md). Local reproducibility evidence is in
`temp/autonomous-design-split/`: baseline snapshots, owner proofs, reconciliation, matching,
source preservation, render/replay comparisons and validation logs.

Final verification passes **878 suites / 7,073 tests** with `npm run test:coverage`, including every
generator coverage threshold. Types, labels, generator/view contracts and documentation references
pass; the documentation check retains five external-fetch warnings. The audit has **69 exhaustive
inference selections**, zero pending/invalid inference and zero conflicts, invalid contexts, contract
errors or incomplete enumerations. All 2,959 unowned source files are byte-identical to the captured
working-tree baseline; all 44 new source files are owned by these checkpoints. The 189 pre-existing
dirty paths and four overlapping source edits remain unstaged and preserved.

## Autonomous continuation (2026-10-29)

The user requested continuation through the remaining batches using existing solution
approaches, documenting and skipping cases needing a further design. This extends the
reviewed minimal mathematical-profile approach to the settled cases below. Incidental
sampling changes are recorded: an ordinary profile choice changes the mixture; conditional
samplers retain the previous probability law within each profile. No weighted matching
framework, generator/view split, ontology change or dependency-policy change is introduced.

| Checkpoint | Original requirements closed | Implementation and evidence | Commit |
|---|---:|---|---|
| Tenths equivalence magnitude | 2 | Proper numerators 1–9 versus equal-whole numerator 10; all ten payloads retained. Existing two tuples survive, with four reviewed new proper-equivalence matches. | `11668120` |
| Rational contextual order sign | 4 | Existing signed/nonnegative helper modes become matching-capable choices; their union is the previous support. | `95a65406` |
| Decimal expanded-form zero | 1 | All six coefficients participate. Four old patterns force zero; the remaining whole parts partition 270/729. | `fdf36dd1` |
| Bounded binary operand widths | 64 | Addition/subtraction within 100/1,000 and multiplication/division within 100. Inclusive bounds retain 100 and 1,000 through three-/four-digit profiles where needed. | `0c879c94` |
| Fraction construction origin | 3 | The dedicated construction view always displays the numerical zero tick in both modes; add its invariant. | `5d3de931` |
| Decimal rounding zero endpoint | 1 | Zero versus positive lower interval endpoints, preserving all six quanta and 24 old place/scenario families. | `241fad3d` |
| Decimal scaling zero coefficients | 1 | All six coefficients participate. Repeated-place patterns and 6,561 free-digit combinations are partitioned without removing a digit pattern. | `c8a7f331` |
| Whole-hour minute zero | 4 | All four clock projections display or necessarily require the zero minute component. Existing configuration inference adds this guaranteed annotation. | `6ae87495` |
| Powers-of-ten zero exponent | 1 | Exponent zero versus exponents one/two retain all three old problems. | `ba2fe6c4` |
| Positive addition judgments | 1 | Positive operands imply answer ≥2, so the exact and adjacent false claims remain positive. Config inference excludes subtraction. | `b560d722` |
| Compensation operand widths | 2 | Existing exact strategy bundles select single-/multiple-digit primary operands; weighted eligible rows retain every old pair and its conditional law. | `15d72265` |
| Inverse-comparison widths | 1 | The compared quantity is the largest primary operand in both inverse projections. Single-/two-digit dividend profiles retain all factor pairs and leave unknown-role selection to the view. | `e5a6b606` |
| Integer place-value scaling zero | 1 | All six coefficients participate. The 269,001 original coefficient vectors partition into 84,681 with zero and 184,320 without. | `5bb56a3d` |

The mixture changes are not necessarily small: at bound 999, compensation's single-digit
profile previously had about **0.004085%** probability and now receives **50%** through the
ordinary two-choice mechanism. Each compensation operation retains all 444,609 pairs
(36 single-digit, 444,573 multiple-digit). Inverse comparison retains 87 pairs (6 single-digit,
81 two-digit). Exhaustive conditional-law checks differ by at most 7e-18 from the original
law. These choices close missing width requirements; no balancing goal or weighted matching
feature is added. Stored sampling/seed outcomes require refresh at source readiness.

The bounded arithmetic sampler compresses each original first draw into its contiguous
admissible second draws. Row mass is the admissible count divided by the original first/second
counts; choosing a weighted row then a uniform second draw preserves the conditional law.
This uses O(bound) rows, avoiding an O(bound²) pair list. The previous within-20 sampler,
legacy within-five aliases, signed/zero/whole-tens branches and unspecified bounds retain
their old paths. Exhaustive pair-count/mass tests and row-endpoint tests cover the extensions.

The 64 original width selections become 187 declared variants. Their existing zero gaps
multiply **30 → 66**: +3/+6 for addition/subtraction within 100, +6/+9 within 1,000, and +6
each for multiplication/division. These **36 inherited obligations** remain owned by RB-A2-D1;
they are not hidden or counted as repaired. All seven target files and 1,013 target conjunctions
remain unchanged. Four added tenths tuples preserve the original 1,209 matches, giving 1,213.
The new matches cover proper equivalent tenths/hundredths through model and number-line
explanations; their targets impose no incompatible scale-factor or denominator restriction.

Source acceptance uses complete selection lineage and mathematical support proofs, with
sampled rendering/replay checks as supplementary evidence. Bounded arithmetic alone has
1,770 planned/replay probes, 846 direct requests, 590 identical question/solution SSR comparisons
and 126 stale-plan rejections. Outside that slice, 648 planned and 642 direct probes preserve
payloads/PRNG continuation; 420 plan-sampling probes preserve old choices. The decimal leaves
each add 64 planned/replay probes and 128 identical SSR comparisons; tenths adds 36 replay
checks and 60 SSR comparisons, and construction adds 144 SSR comparisons.

Across the continuation, **86 original requirements close** and the width partitions expose
**36 inherited zero obligations**, so **313 − 86 + 36 = 263** source gaps remain. Facets are
zero **177**, integer operand width **12**, fraction magnitude **47**, sign **19**, and number
kind **8**. All remaining gaps have explicit owners in **22** dependency scopes, plus the
separate reasoning defect and two acceptance scopes. All were reviewed; their unresolved
contracts are documented below. There are no policy retirements or reopened requirements.

The Area allowlist, integer qualification, range-policy exclusion and representation-completeness
separation are unchanged. The evaluator remains annotation-only. The stored snapshot is unchanged
at **2,542 raw / 2,528 distinct** non-range findings; source repairs do not rewrite its labels.
Canonical regeneration and VQA still await source readiness and the separate reasoning defect.
Local evidence is in `temp/continuation-batches/`; durable gap ownership is in the
[progress ledger](label-dependency-progress.md).

Final validation passes **855 suites / 6,864 tests** with `npm run test:coverage`, including
all generator coverage thresholds. Types, labels, generator/view specifications and documentation
references pass; the documentation check retains five external-fetch warnings. The final
audit has **1,455 selections**, zero conflicts, invalid contexts, contract errors or incomplete
enumerations, and **82 exhaustive / zero pending / zero invalid** inference selections.

### Earlier continuation deferrals (superseded by the autonomous/decision split)

These were retained obligations, not policy retirements. The split above now identifies which
are engineering work and which depend on input. This table preserves the preceding review;
it must not be read as 22 questions awaiting user decisions.

| Owner | Required further design and counterexample |
|---|---|
| RB-A1-D1 — unspecified binary bounds | Eight configurations resolve to `Number.MAX_SAFE_INTEGER`. Extending the finite O(bound) sampler is infeasible; imposing a cap removes supported problems. Review an analytical conditional sampler and safe-integer support before extending these profiles. |
| RB-A2-D1 — binary zero | `1 + 1` has no participating zero in boxes/story projections, while a number line displays origin zero. The generator already owns both zero members; adding a view invariant duplicates ownership under SPEC-8/SPEC-11. A producer/view ownership migration must preserve both contexts and all targets. |
| RB-A3-D2 — writing zero | The number-line origin and high-range coefficient strips have different evidence from positive number/name tasks. A single generator absence rule is false for the former; a view invariant conflicts with the current generator selector. |
| RB-A3-D3 — known reasoning defect | The proposed answer can render 200 for `23+32+45=100`. This is an open projection/compatibility content defect even though its former numeral dependency is retired; it needs an explicit repair design. |
| RB-A6-D1 — judgment/estimation zero | Subtraction answer 1 can display false claim 0; estimation proposals and rounding steps vary with view randomness. Generator positivity does not establish zero absence in those projections. |
| RB-A7-D1 — parity grouping | Counts 1, 2 and 3 respectively expose grouping counts 0/1, 1/0 and 1/1. Raw count zero and grouping-component zero need a shared contract before reusing the count generator's zero selector. |
| RB-A9-D1 — remaining place-value/rounding zero | Grade-1 concrete models already prove zero hundreds coefficients, but the owning false `requireZero` config conflates no declaration with explicit `NumbersWithoutZero`; adding inference can produce contradictory claims. Migrate that existing result-zero selector/compatibility contract. Integer rounding's zero endpoint also depends jointly on range and magnitude; an unconditional profile admits impossible selections. |
| RB-A9-D2 — remaining place-value widths | Existing flags constrain smallest/largest operands jointly and overlap range/regrouping choices. A further selector needs an explicit joint migration of those flags and direct fallbacks; copying one independent width field does not prove preserved support. |
| RB-A10-D1 — algorithm zero | Zero partial products, quotient positions, remainders and exchange counts can be printed or omitted independently of positive operands. Review participating intermediate evidence across question/solution procedures before partitioning the pools. |
| RB-D1-D1 — algebra | Hidden rational domains/bindings do not establish visible or necessarily required sign, zero or domain claims for `3+x` versus substituted expressions. A domain/evidence/consumer contract is needed. |
| RB-D2-D1 — powers | Single-power versus mixed-expression structure uses different empty/contextual schema bindings. Mandatory single-power profiles with an unrestricted mixed fallback need a direct/planned contract review. Mixed expressions also vary in visible intermediates and cancellation; do not classify a sampled expression. |
| RB-F1-D1 — decimal writing | `5.008` has positive whole/fractional quantities in a name task but zero named coefficient slots in numeral construction. The projection-sensitive component boundary needs a design before a generator-wide zero declaration. |
| RB-F2-D1 — decimal inequalities/algorithms | Comparison suffix repair correlates digits, first difference and precision; an independent zero digit profile does not preserve that joint support. Arithmetic can introduce zero only in exchanges/intermediates, requiring its evidence contract first. |
| RB-F3-D1 — fraction arithmetic/benchmarks | Proper inputs can coexist with whole/improper results, transformed fractions and benchmark candidates. Agree the participating-object/mixed-magnitude contract; one input or internal pool name is insufficient. |
| RB-F4-D1 — division zero | Shared model leaves accept general-division frames with zero origin and quotient-family payloads without that frame. Story questions may omit the model that solutions show. Empty view configs cannot distinguish those cases; payload-driven inference is excluded. |
| RB-F4-D2 — division magnitude | Dividend, divisor, quotient, reciprocal and partition measures can straddle magnitude one. The quotient-only selector additionally has carefully preserved aliases preventing the old 1→3 fallback widening. Both need a joint migration review. |
| RB-F4-D3 — whole-sharing kind | Adding `FractionNumbers` to whole-sharing makes it compete with a distinct existing fraction-as-quotient choice. Preserve that original-operand routing through an explicit profile/ownership design. |
| RB-F7-D1 — product magnitude | Multiplier, quantity, product and partition measures can have different magnitudes in one exercise; choosing a label from one factor would silently select a new meaning. |
| RB-F7-D2 — product-story zero | Positive question quantities gain a zero-origin model only in solutions. Neither zero member is invariant across both modes under the present annotation contract. |
| RB-F8-D1 — rational axes | An unchanged axis can display `0/1`, `1/2` and `5/2` together. Classifying only the marked point versus all represented fractions requires a mixed-magnitude scope decision. |
| RB-F9-D2 — contextual zero | Numeric values and visible zero references depend on the contextual projection. Hidden reference values do not supply a universal occurrence declaration. |
| RB-M2-D1 — unrestricted clock minutes | The legacy zero selector constrains seconds at second precision, while minutes can still be zero or positive. Extending it needs a precision-aware selector migration that preserves static inference and direct fallback semantics. |
| RB-M3-D1 — elapsed/interval time | A question such as 1:31 to 2:05 has positive components; its solution introduces reference 2:00. Mode-specific component evidence needs a further annotation/model contract. |

## Configuration inference checkpoints (2026-10-29)

The user approved configuration-based `inferredLabels`, superseding the proposed conditional-alias
library repair for the six settled cases. Prefer matching-capable invariants and schema choices;
use inference only when these cannot express a sound declaration without inappropriate behavior
changes. See [SPEC-12](../spec-general.md#spec-12--inferred-annotations-are-a-fallback-without-matching-capabilities)
for alternatives, ownership and the deliberate matching limitation.

1. **Contract and validation:** common schema-typed spec field, output eligibility/ownership,
   pure synchronous runtime checks, read-only complete configuration and unchanged random state.
2. **Resolution, identity and audit:** integrate planned/direct owner resolution before generation;
   bind source and output ontology semantics into artifact identity; verify replay; distinguish
   static omissions, pending inference and exhaustively validated configuration outcomes.
3. **Six acceptance cases:** two near-doubles width claims and four expanded-form zero claims,
   preserving configuration, sampling, targets, matching and rendering. Verify all old choices,
   both generation paths and both modes before updating closure counts.

All callbacks receive the same owning configuration, with no feedback between rules. No generated
payload, image or graph-driven label completion participates. The existing annotation evaluator,
Area allowlist and range-policy exclusion remain unchanged. Inference outputs cannot admit new
matches, select configurations or satisfy target participation requirements.

The source baseline is **391** unresolved selection/facet requirements. `produces` is only a
possible-output declaration, so introducing a callback closes no finding by itself. Unknown
configuration outcomes remain pending; sampled checks cannot be presented as exhaustive proof.
The completed third inference checkpoint established six closures, leaving **385** source gaps.
The subsequent measurement split closes 21 more; two subtraction-width fixes and the
21 zero-absence repairs reduce the total to 341. The three width-profile checkpoints below
close 30 original width requirements and expose two inherited zero obligations, leaving 313.
The subsequent autonomous continuation closes 86 original requirements and exposes 36 inherited
zero obligations, leaving **263**. The known
reasoning-view content defect remains separately open. Dataset regeneration and VQA still wait
for source readiness under the existing agreement.

Checkpoint 1 introduces the contract and guards without adding module inference declarations
or connecting them to production generation yet. Validation and subsequent checkpoint results
are recorded in the progress ledger as they complete.

Checkpoint 2 connects both planned and direct configuration resolution. Each owning callback
runs before mathematical generation, using the same read-only snapshot as its sibling callbacks.
The resulting annotations are checked by the existing shared contract and dependency gate.
Replay resolves the same configuration and recomputes these annotations; the browser consumes
the prepared configuration without rerunning inference.

The static audit keeps the original `declaredLabels` alongside `annotationResolution`:

| State | Dependency input and readiness meaning |
|---|---|
| `not_required` | No inference entries; assess ordinary declarations. |
| `exhaustive` | A reviewed resolver contract establishes the complete configuration; assess the actual combined output and retain the parent selection ID. |
| `pending` | Complete outcomes are unproven; retain declaration findings and block source readiness. |
| `invalid` | Declaration, ownership or execution contract failed; retain declaration findings and report the error. |

The first proof mechanism supports singleton outcomes from direct label arrays and the reviewed
`selectExactMatch`, `selectExactLabelSetMap` and `resolveRangeFromLabels` factories. Arbitrary
callbacks, copied resolver metadata and ontology-neutral functions do not establish exhaustive
outcomes. No seeds are sampled to infer determinism. A later reviewed finite-outcome mechanism
can extend this without treating potential `produces` labels as actual output.

The subtraction-width checkpoint also reviews and registers the existing deterministic
`hasLabel` and `selectExactLabelMap` factories. Their resolution behavior and metadata are
unchanged. Copied metadata does not certify a wrapper, and unknown outcomes remain pending.

Module artifacts bind the inference source/import closure and declared output ontology semantics.
These outputs do not enter matching capabilities. At source readiness, run the authoritative
dataset graph rebuild (`--rebuild-graph`); existing no-op receipts alone do not establish freshness
after the pipeline-version change. The current stored snapshot remains an audit of persisted
labels, without retroactively applying source inference.

The [measurement generator/view split](#proposed-measurement-generatorview-split-2026-10-29)
is implemented and verified in three checkpoints.
The broader work remains in the [refreshed backlog](#consolidated-declaration-backlog-2026-10-28),
[remaining batch roadmap](#remaining-batch-roadmap) and
[algebra/parity decisions](#algebra-and-parity-decision-note). The
[second measurement batch](#second-measurement-batch), including M2b, is implemented.
[M3 operand-digit declarations](#m3-operand-digit-declarations-2026-10-27) are implemented
in separate division and multiplication checkpoints. The
[integer-only operand-digit gate](#integer-only-operand-digit-gate-2026-10-28) narrows the
remaining measurement obligation to ten integer addition/subtraction selections. The
[M4 width choices](#m4-integer-additive-width-choices-2026-10-28) resolve all ten through
explicitly selected generator configurations and a separately approved sampling change.
The [C1 currency batch](#c1-currency-word-problem-declarations-2026-10-28) adds supported
quantity and notation invariants in two separate checkpoints.
The [C2 currency batch](#c2--currency-number-kinds-preserving-the-conversion-competency)
closes all 18 remaining currency source findings and preserves the eight integer digit
obligations. Autonomous execution started from **1,307 distinct non-range source gaps**;
the [progress ledger](label-dependency-progress.md) tracks current counts and child decisions.
The unchanged stored snapshot has **2,542 raw / 2,528 distinct non-range findings** under the
narrowed policy, compared with 4,146 raw / 4,012 distinct under the preceding policy.

The autonomous declaration pass and necessary-evidence re-review have triaged all 26 original
source scopes, followed by the six configuration-inference acceptance cases:
**1,119 requirements repaired, 113 newly exposed, 38 retired by policy, 263 remaining**.
All remaining gaps have exact owners in **22 decision batches**; the reasoning-view content
defect remains a separate open scope even though its numeral requirement is retired.
No independent declaration repair remains queued. The Area allowlist, integer-only
digit qualification and range-policy exclusion are unchanged. Dataset acceptance still waits
for the remaining source decisions and their implementations. The implemented narrowing is
[conditional notation dependencies](#agreed-direction-conditional-notation-dependencies);
representation completeness remains a separate design question.

### Completed inference acceptance cases

This section preserves the original2026-10-29 acceptance checkpoint. The2026-11-01
[canonical strategy profiles](canonical-range-autonomous-rollout.md#fourth-batch-flexible-integer-strategies-and-declared-widths)
subsequently replace the near-double width inference with ordinary matching-capable declarations.
Those two original cases retain their truthful labels through the declared profiles; the four
expanded-form cases still use the configuration-only fallback. The common inference API and its
exclusion from matching are unchanged. Counts and preservation comparisons below are historical.

| Owner / resolved configuration | Added annotation | Exhaustive evidence | Why use the fallback here? |
|---|---|---|---|
| Near-doubles, maximum 10 or 20 | `SingleDigitSmallestOperand` | The smaller positive integer is `b`, with `2b + 1` below the configured bound. Thus `b <= 9`; the other operand may be 10. | Width depends on both strategy and range. A strategy-wide label overclaims wider configurations; additional selectable profiles would require redesigning legacy choice and sampling behavior. |
| Expanded form, existing maximum-at-most-1000 branch, two or three terms | `NumbersWithoutZero` | Every required expansion term is positive; solutions show these terms. Zero digits inside a numeral are not separate zero-valued operands/components in this layout. | Zero occurrence differs by the existing generator/rendering branch; it is not a module or cardinality invariant. |
| Expanded form, larger branch, two or three nonzero terms | `NumbersWithZero` | The complete place strip has at least four positions and only two or three nonzero coefficients, so a zero coefficient is visible in both modes. | The claim requires the complete range/cardinality configuration; adding branch aliases would change existing fallback selection. |

These are the six original selection/facet findings, not six labels or six sampled successes.
All 12 admitted selections for these two owners have exhaustive singleton configuration outcomes;
six add a label and six retain their existing annotations. `declaredLabels` still exposes the
original six omissions, while actual resolved output closes them. The source report therefore
contains **385 effective gaps**, with zero pending/invalid inference selections and no new gaps.

All 1,013 targets, 1,195 matches and 1,263 selections remain unchanged. The complete preservation
comparison covers 2,526 question/solution probes and 2,808 stored-origin draws: configuration,
mathematical payload, view configuration, fingerprints and random continuation are identical.
The two generators only gain spec metadata and annotation declarations; mathematical branches,
schemas and view sources are unchanged. The stored dataset itself is unchanged, so its findings
are not counted as repaired before regeneration. See the
[checkpoint ledger](label-dependency-progress.md#configuration-inference-checkpoint-3--six-acceptance-cases-2026-10-29).

## Place-value subtraction width fixes (2026-10-29)

The two supported RB-A9-D2 omissions are closed: `2.NBT.B.7-concrete-regrouping~0130749a`
with `place-value-arithmetic-model`, and `2.NBT.B.7-model-to-written-method~7682ea5d`
with `place-value-arithmetic-written-method`.

The owning generator adds `MultipleDigitLargestOperand` only when its resolved operation is
subtraction and regrouping is required. The existing sampler enforces `num1 > num2` and
`num1 % 10 < num2 % 10`. A one-digit minuend would contradict these inequalities. Both
two- and three-digit minuends remain possible, so `TwoDigitLargestOperand` would overclaim.
No range interpretation or sampling bound changes are needed.

Matching-capable declarations were reviewed first, following SPEC-12. An invariant or a
label on subtraction/regrouping alone would be false. Ordinary equivalent operation bundles
plus compatibility can constrain the planned path, but direct `extractConfig` does not apply
that compatibility: tied plain/enriched fallbacks consume extra randomness and can select an
untrue width annotation. A context-aware resolver could filter them, but the current fallback
validator requires each authored bundle to resolve without that context. Supporting those
conditional bundles would require a separate schema-contract extension. A new profile or
module split is disproportionate to this additional annotation and would require another
preservation review. Therefore this batch uses the agreed inference fallback, preserving the
existing schema, matching capabilities and mathematical sampler.

The matching caveat remains deliberate: `produces` does not make an explicit
`MultipleDigitLargestOperand` target match this generator. Inference runs after ordinary
configuration resolution and before generation in both planned and direct paths. It does not
read generated operands, call the graph, select a profile or consume randomness.

The existing pure `hasLabel` and `selectExactLabelMap` factories are registered for static
singleton proof. All 22 admitted place-value selections now resolve exhaustively; two add
the width, and 20 retain their existing labels. Combined with the preceding acceptance
owners, the audit has 34 exhaustive and zero pending/invalid inference selections.
Exactly two source requirements close, **364 → 362**, with no new non-range requirements,
conflicts, invalid contexts, contract errors or incomplete enumerations. The four remaining
place-value width findings still need ordinary profile/model decisions.

The graph, evaluator, Area allowlist, integer-only qualification and range-policy exclusion
are unchanged. The audit implementation identity changes because `resolvers.ts` participates
in its hash; this does not retire or change any dependency rule. Stored data remains at
**2,542 raw / 2,528 distinct** non-range findings. Regeneration and VQA still wait for source
readiness and the separately tracked reasoning content defect.

Verification evidence is retained under `temp/place-value-width-fixes/`. The
[progress ledger](label-dependency-progress.md#place-value-subtraction-width-acceptance-2026-10-29)
records the preservation checks and updated totals.

## Conditional zero-absence batches (2026-10-29)

Four separately reviewed batches close **21** source zero requirements, **362 → 341**,
without changing targets, matching choices, mathematical schemas, sampling or rendering.
These are configuration guarantees, not classifications of generated payloads. Each owner
uses `inferredLabels` only after review of the matching-capable alternatives under SPEC-12.

| Owner | Existing configuration guard | Universal evidence and excluded cases | Closures |
|---|---|---|---:|
| `integer-rounding` | `range.max > 1000` and magnitude 10, 100 or 1000 | The sampler clamps its minimum to at least 1000; each permitted magnitude divides 1000, so the lower endpoint is positive. The number lies strictly between endpoints, making both distances, midpoint and rounded answer positive. The sole consumer displays only those positive values/ticks. Legacy intervals and magnitudes 10,000/100,000 may expose endpoint zero and remain unannotated. | 3 |
| `writing` | `!requireZero` and `100 < range.max <= 1000` | Every successful payload contains a positive `number` without a high-range coefficient strip. Numeral/name/trace/count consumers expose that number or necessarily require its answer; empty block groups are omitted. The number-line consumer requires `NumbersSmaller100`, which forces `max <= 100`, excluding its zero origin from this guard. Explicit zero and larger coefficient-strip configurations remain unchanged. | 7 |
| `time` | `!requireZero` and either half-hour intervals, or minute intervals with `requireMultipleOf5` | All four clock projections use hours 1–12 and omit seconds at these precisions. Minutes are 30 or one of 5, 15, 25, 35, 45, 55. Stored midnight bookkeeping and omitted seconds are not participating zero values; leading zero glyphs do not create another number. Whole-hour, unrestricted-minute and explicit-zero configurations remain outside the addition. | 10 |
| `place-value-arithmetic` | Subtraction, `requireMultipleOf10`, no regrouping or conflicting width flags, and `!requireZero` | The finite pair list contains positive whole-tens operands with a strictly positive difference. All three consumers use the existing tens-only presentation, omit empty place counts and expose positive tens counts/results. Explicit zero-result subtraction and addition remain outside the guard. | 1 |

Matching-capable alternatives were considered first. None of these is a module invariant.
An unconditional label on one contributing choice overclaims another supported configuration:
rounding magnitude ignores its endpoint range; writing range ignores explicit zero; clock
interval ignores the existing zero selector; and whole tens alone includes addition and zero
results. A blanket false-zero default also reaches zero origins, coefficients or components.
Conditional equivalent bundles have the direct-resolution fallback/context limitations recorded
in the preceding width checkpoint. New profiles would introduce a mathematical selection or
sampling decision; no different payload/task contract warrants a module split here.

Inference is therefore an additional-annotation fallback. It adds no matching capability or
participation condition. Existing matching-capable zero selectors are preserved and same-owner
duplicate outputs are deduplicated. The graph, complete Area allowlist, integer qualification,
range-policy exclusion and representation-completeness separation are unchanged.

The integrated audit enumerates all 1,284 selections. All 66 affected owner selections have
exhaustive configuration outcomes; exactly 21 gain a label. Across all inference owners there
are 78 exhaustive selections, zero pending and zero invalid. The source now has **341** gaps
across **263** selections, with zero conflicts, invalid contexts, contract errors or incomplete
enumerations. Remaining facets are zero **152**, operand digits **109**, fraction magnitude
**49**, sign **23**, and number kind **8**. Four rounding cases, four writing cases, seven clock
cases and the other place-value zero cases retain their existing decision owners.

All **1,013 targets**, **1,209 tuples**, and complete plan domains, correlations and ordering
are unchanged. Before/after probes preserve configurations, payloads and random continuation
for 396 planned draws and 558 direct requests, including 537 non-null direct results.
All 132 question/solution SSR comparisons are byte-identical; 396 replay checks pass and 66
stale source plans are rejected. These probes are sampled checks, supplementary to exhaustive
configuration-domain equality and the mathematical/source proofs. All seven target files and
3,050 unowned source files are unchanged.

The audit identity remains `042ad7dd13ca396a6d49306974725c71fd4e6f12f82c655dd71d78fa8bf5adad`.
Stored data still has **2,542 raw / 2,528 distinct** non-range findings across 1,282 samples;
source closures do not rewrite that snapshot. Canonical regeneration and VQA still wait for
source readiness and the separately tracked reasoning content defect.

Evidence: `temp/remaining-zero-batches/` contains source snapshots, four-owner preservation,
exact audit reconciliation, individual proof reviews and validation logs. The
[progress ledger](label-dependency-progress.md#conditional-zero-absence-acceptance-2026-10-29)
records the current owners and acceptance checks.

### Minimal positive binary width profiles within 20

**Implemented in three checkpoints on 2026-10-29.** The user accepted incidental sampling changes
to close these gaps and requested minimal profiles, without a balancing framework. Of the
102 pre-batch `arithmetic-ops-pairs`
width findings, a bounded first slice contains 30 positive, zero-free selections within the
existing inclusive maximum 20: 14 ordinary addition, 14 subtraction, and two equal-addend
selections. The other 72 cover wider or unspecified bounds and multiplication/division.

The same complete current configuration can produce `1 + 1` or `10 + 10`, and `2 - 1` or
`20 - 10`. Configuration inference cannot distinguish those draws. Reinterpreting the bound
or labeling the sampled payload would violate the agreed scope.

Use two ordinary matching-capable profiles: largest primary operand at most 9
(`SingleDigitLargestOperand`), or between 10 and 99 (`TwoDigitLargestOperand`). They partition
the existing positive within-20 cases without removing any concrete problem. Inversion views
retain the original operation's operands, including a necessarily required missing operand.
Existing targets remain unchanged; broad requests may admit both profiles, and explicit width
requests can match the corresponding capability.

The existing planner selects alternatives uniformly. Its incidental sampling effect is accepted:

| Existing positive configuration | Previous single-digit-largest share | Single-/two-digit share |
|---|---:|---:|
| Ordinary addition | 29.310224% | 50% / 50% |
| Ordinary subtraction | 11.544814% | 50% / 50% |
| Equal addends | 90% | 50% / 50% |

These current shares are analytical consequences of the sampler: addition uses
`sum(a=1..9, 9/(20-a))/19`; subtraction uses `sum(s=1..8, (9-s)/(20-s))/19`; equal addends
draw uniformly from 1 through 10. They are not empirical estimates.

Preserve all old supported pairs and their conditional distribution within each chosen width. Seeded
outcomes and random continuation may change inside the slice. Keep signed, zero, whole-tens,
wider-bound and unspecified-bound configurations on their existing paths. Preserve all target
coverage, rendered task contracts, the Area allowlist and range-policy exclusion.

No weighted-profile selection framework or generator/view split is needed. A bounded local
sampler retains the previous conditional pair probabilities; ordinary schema alternatives make
the widths matching-capable. The profiles are justified by gap closure, not a balancing goal.

Before implementation acceptance, resolve the existing small-width aliases in
`requireMultipleOf10` and the direct-resolution conditional-fallback contract. Prove each
profile is nonempty and their supports are disjoint/exhaustive; preserve the existing
conditional pair probabilities rather than replacing them with a uniform pair sampler.
Verify unchanged behavior outside this slice, all targets, newly admitted matches, and every
compatible projection. Rematching may multiply existing non-width findings, so reconcile
actual introduced requirements; do not assume a net reduction of 30 before the audit.
Use separate addition, subtraction and equal-addend checkpoints.

The first checkpoint introduces `largestOperandDigits` with the existing schema-choice
contract: `0` retains the original sampler, and `1`/`2` select the two width profiles. Its
compatibility rule initially enables ordinary addition only. The existing within-5
single-digit alias moves from `requireMultipleOf10` to this field without changing its
mathematics; smallest-operand aliases retain their original owner. Direct resolution uses
the same width boundary, and an unrestricted outside-slice selection adds no random draw.
The payload remains `{num1, num2, answer, operation}`, so no consumer changes are required.

Addition has 190 supported ordered pairs, split into 81 single-digit and 109 two-digit
pairs. Their original probabilities are `1 / (19 * (20 - first))`; conditioning these
weights on width preserves the relative distribution without rejection or retrying another
profile. Exhaustive support tests and interval tests cover every pair. No inference callback,
shared resolver extension or dependency-policy change is introduced.

Addition acceptance closes the 14 original requirements: **341 → 327** source gaps, with
1,298 admitted selections and no new omissions or conflicts. All 1,013 targets and 1,209
tuples remain. Verification includes 936 planned probes, 846 direct requests, 312 exact
question/solution SSR comparisons, 936 replay checks and rejection of 126 stale source plans.
The 72 focused tests, type check and declaration audit pass. Evidence is under
`temp/arithmetic-width-profiles/`, including exhaustive selection lineage; sampled probes
are supplementary evidence rather than an exhaustive claim about random outputs.

The second checkpoint extends the same field to subtraction. Its 190 original positive
problems partition into 36 single-digit and 154 two-digit primary-operand pairs. The old
sampler chooses the subtrahend first, then a positive difference; the local sampler preserves
those probabilities while classifying the resulting minuend and subtrahend. In particular,
`10 - 1` belongs to the two-digit profile even though its difference is one digit. Equal-addend
addition remains on its old path until the third checkpoint.

Subtraction acceptance closes another 14 original requirements: **327 → 313** source gaps,
1,312 selections and no new omissions or conflicts. All 1,013 targets and 1,209 tuples remain.
Cumulative preservation checks cover 1,020 planned probes/replays, 846 direct requests, 340
exact SSR comparisons and 126 stale-plan rejections. All 77 focused tests and type checking pass;
the subtraction evidence is alongside the first checkpoint under the same directory.

The third checkpoint adds equal-addend addition: single-digit addends are uniform on 1–9,
and the two-digit case is exactly `10 + 10`. All ten previous exercises remain supported,
and every result is even. Iterated subtraction retains its previous behavior. No generator
or view ID changes, target changes, adapters, inference or automatic completion are involved.

The final audit verifies **all 30 original width closures**, leaving 72 widths in RB-A1-D1.
The two equal-addend selections also had unresolved zero annotations; their four width
variants inherit four such omissions. These **two additional zero obligations** belong to
RB-A2-D1, so the net source backlog is **341 − 30 + 2 = 313**, across 237 selections.
Remaining facets are zero **154**, operand digits **79**, fraction magnitude **49**, sign **23**
and number kind **8**. No new conflict, invalid context, incomplete enumeration or pending
inference appears. Representation completeness and range-policy work remain excluded.

All **1,013 targets / 1,209 tuples** remain, with no new matches and **1,314 selections**.
Final cumulative verification covers 1,032 planned draws/replays, 846 direct requests, 344
exact question/solution SSR comparisons and rejection of 126 stale source plans. The 672
planned and 780 direct outside-slice probes preserve payloads and random continuation;
600 plan-sampling probes preserve outside-slice choices. All seven target files, unowned
sources, graph/evaluator, Area allowlist and stored dataset are unchanged. Schema and artifact
identities correctly change for the edited producer; old receipts are not silently replayed.
The stored backlog remains **2,542 raw / 2,528 distinct** findings. Dataset regeneration and
VQA still wait for source readiness and the separate reasoning-view content defect.

Final validation passes **853 suites / 6,812 tests** with `npm run test:coverage`; every
generator meets the coverage thresholds. This generator has **87.57% statements / 82.70%
branches**. Type, label, generator/view specification and documentation checks pass; the
documentation check retains five external-fetch warnings. Independent mathematical, schema
and preservation reviews found no unresolved implementation issue.

The user supplied the decision required by the
[autonomous execution agreement](#autonomous-execution-agreement-2026-10-28), which places a
"mathematical schema distinction, or sampling/rendering change" in a decision batch.
Local selection inventory and derivation: `temp/remaining-zero-batches/next-width-decision.md`
and `next-width-inventory.json`.

The next evidence review also reconfirmed that ten decimal-zero and ten numerical-power
sign/zero requirements vary within their current complete configurations. Examples include
decimal expanded form `0.103` versus `917.785` (the same six-coefficient chart), decimal
rounding intervals `[0,100]` versus `[220,230]`, and single powers `0^1`, `2^2`, and `(-1)^3`.
These are counterexamples to a universal current-config label, not sampled completeness proofs.
A small future decimal batch could expose the actual zero-coefficient distinction before
generation; it needs a matching/sampling design rather than an inference callback over `{}`.

For the two tenths-equivalence findings, the ontology already defines improper fractions to
include numerator magnitude equal to denominator. Thus `10/10 = 100/100` is improper; no new
ontology interpretation is required. The blocker is a shared empty configuration that draws
proper and equal-whole cases with a 90/10 mixture. An ordinary magnitude profile must preserve
numerator ten and explicitly address that distribution. Three nonmixed-product findings also
have both all-proper and all-improper represented operands/partition measures under the same
configuration, so neither constant magnitude label is justified. These five findings remain
in their existing owners. Detailed counterexamples are in `fraction-next-review.md` and
`time-next-zero-review.md` under the same evidence directory.

## Proposed measurement generator/view split (2026-10-29)

**Status: implemented and verified on 2026-10-29 in three checkpoints.** This is the RB-M1-D1
repair batch. It supersedes the proposed
`numericProfile === 'legacy'` inference for the 21 remaining conversion number-kind gaps.
The foundation checkpoint closed no source gap. The completed migration and fresh audit
verify all 21 original number-kind repairs, reducing the baseline **385 → 364**.

Structural splits should be rare. First consider a truthful invariant, a label bundle on an
existing choice, or a coherent explicit schema profile. Consider a split when mathematical
contracts or learner tasks genuinely differ, as described by
[IMPL-7](../implementation-general.md#impl-7--extend-before-you-create-extend-only-when-changes-are-surgical-otherwise-create),
[IMPL-G7](../implementation-generator.md#impl-g7--extend-capabilities-within-a-stable-payload-contract)
and [SPEC-V6](../spec-view.md#spec-v6--an-ability-driven-task-identity-is-a-leaf-view).
Under this initiative, prepare the contract boundary and migration evidence and obtain explicit
confirmation before implementing such a split. Routine autonomous declaration approval does
not cover it. `inferredLabels` remains the fallback when good matching-capable alternatives
are unsuitable, with the matching limitation in [SPEC-12](../spec-general.md#spec-12--inferred-annotations-are-a-fallback-without-matching-capabilities).

The user clarified the migration criteria:

- A broad target may validly match both resulting generators. Additional supported matches
  are acceptable; they do not require artificial exclusive routing.
- No currently covered target may lose coverage. Also retain a semantically equivalent path
  for each existing conversion task/configuration family, so a surviving unrelated match
  cannot hide the removal of a supported exercise.
- New module IDs changing sample keys, seeds, replay identities and cache/artifact identities
  are already accounted for. Exact old tuple or sample identity preservation is not an
  acceptance criterion for this proposed split.
- Targets, existing task layouts and mathematical case domains stay intact. The complete
  Area allowlist, integer-only digit qualification and range-policy exclusion stay intact;
  representation completeness stays separate. No payload adapters or graph-driven completion
  are introduced. The matcher itself is unchanged; ordinary module capabilities change.

### Contract and declaration boundary

Today `measurement-conversion` always creates an integer equivalence sequence. Its `legacy`
profile stops there; its `integer` and `decimal` profiles additionally create two exact
equalities in `numericExamples`. The execution view uses the optional field's presence to
switch from larger-to-smaller conversion to bidirectional conversion. Derivation and table
views use the integer sequence and ignore the additional numeric examples. Consequently,
letting a decimal-producing contract feed either projection would not establish decimal
evidence in the rendered exercise.

The split makes these two mathematical contracts explicit. It needs no conditional inference
for number kind and no third producer merely to distinguish integers from decimals.
The names below define the approved new IDs/types; checkpoint results are recorded below.

| Role | Proposed contract and declarations | Consumers / task |
|---|---|---|
| Generator `measurement-unit-equivalences` | `UnitEquivalenceSequenceProblem`: required `pair` and five `equivalents`; existing seven `unitPair` choices; invariant `IntegerNumbers`, `NumbersWithoutNegatives`, `NumbersWithoutZero` and `UnitScaleRelation`. No `numericProfile`. | One-way conversion, standard-unit derivation and conversion table. |
| Generator `measurement-conversion-values` | `MeasurementConversionValuesProblem`: required `pair` and required `numericExamples` containing number kind and two exact equalities. Existing seven `unitPair` choices and ordinary `integer` / `decimal` schema choices; existing positive/nonzero and relation invariants. No `legacy` alternative or unused sequence. | Bidirectional conversion. |
| View `measure-conversion-to-smaller` | Accept only `UnitEquivalenceSequenceProblem`; retain `ProcedureExecution`, `ArabicNumerals`, `Base10` and an empty view schema. | Current larger-to-smaller task, fixed by the leaf view. |
| View `measure-conversion-bidirectional` | Accept only `MeasurementConversionValuesProblem`; retain the same Ability and notation declarations and an empty view schema. | Current two-direction task, fixed by the leaf view. |
| Existing `measure-conversion-derivation` | Accept `GenericUnitScaleRelationProblem` or `UnitEquivalenceSequenceProblem`; retain current declarations. | Preserve both `measurement-unit-scale` and standard-unit derivation paths. |
| Existing `measure-conversion-table` | Accept only `UnitEquivalenceSequenceProblem`; retain `Formalization`, `ConversionTable` and notation declarations. | Preserve the current table task. |

Keep all unit-pair label bundles and scale factors, including volume context on liter/milliliter.
Number kind belongs to each producer; notation and Ability stay view-owned. The sequence
producer's invariant must not also appear in its schema. The numeric producer's two number
kinds stay schema-owned. Check ownership against every compatible consumer, including the
unchanged generic-unit-scale producer.

Define the concrete object types and `ViewTypeMap` contracts before independent role work
([IMPL-8](../implementation-general.md#impl-8--establish-the-shared-problem-contract-before-parallel-role-implementation)).
Use the types to express real payload boundaries, not labels or target IDs to discriminate
between producer implementation branches. Both models remain Ability-neutral under
[IMPL-G8](../implementation-generator.md#impl-g8--payloads-are-ability-neutral-mathematical-models):
retain exact equalities and sequence witnesses, but put conversion direction, blanks, prompts
and requested responses in the views. Reuse the unit-factor definitions, exact arithmetic,
formatters and React components. Remove the old optional-field task dispatch when its consumers
have migrated; do not retain a compatibility adapter or duplicate production modules.

### Matching migration review

The baseline is the current working-tree catalog on `codex/label-dependency-audit`, after
`b485b36b` and including the already present ontology-adoption work. It has **1,013 normalized
targets, all covered; 1,195 target/generator/view tuples; and 1,263 admitted selections**.
The affected `measurement-conversion` family has **35 targets, tuples and selections**.
The additional generic `measurement-unit-scale` / derivation path must also survive.

| Existing route / resolved profile | Required successor | Existing selections |
|---|---|---:|
| `measurement-conversion` / execution / `legacy` | Unit-equivalence generator / to-smaller view, same unit pair | 7 |
| `measurement-conversion` / execution / `integer` | Conversion-values generator / bidirectional view / `integer`, same unit pair | 7 |
| `measurement-conversion` / execution / `decimal` | Conversion-values generator / bidirectional view / `decimal`, same unit pair | 7 |
| `measurement-conversion` / derivation / `legacy` | Unit-equivalence generator / existing derivation, same unit pair | 7 |
| `measurement-conversion` / table / `legacy` | Unit-equivalence generator / existing table, same unit pair | 7 |

The review uses the actual catalog loader, nominal payload-type parser, matcher and admitted
selection planner with prospective descriptors and a scratch type fixture. It leaves production
types, specs and targets unchanged. Its counts establish feasibility of matching the proposed
contracts; they do not establish implemented generation or render correctness. Re-run the
same comparison against the real modules after implementation.

The completed in-memory comparison gives:

| Measure | Current catalog | Proposed catalog |
|---|---:|---:|
| Covered normalized targets | 1,013 | 1,013 |
| Target/generator/view tuples | 1,195 | 1,209 |
| Admitted selections | 1,263 | 1,284 |
| Targets served by the conversion family | 35 | 35 |
| Conversion-family tuples | 35 | 49 |
| Conversion-family selections | 35 | 56 |

There are **zero lost targets**, all **35** old selections have the designated successor,
and unaffected tuple keys are unchanged, including the generic derivation path. The proposed
type graph admits only the intended producer/consumer combinations. The 56 local selections
have **zero non-range missing requirements, conflicts or prospective ownership violations**.
This is declaration/configuration evidence for the proposed descriptors, not an implemented
source closure or verification of rendered evidence.

The **14 additional tuples / 21 additional selections** are fully accounted for:

| Existing target family | Additional path | Tuples | Selections | Review |
|---|---|---:|---:|---|
| Seven `4.MD.A.1-convert-larger-to-smaller` targets | Conversion-values / bidirectional, integer and decimal alternatives | 7 | 14 | Their conjunction requests the unit-pair relation and `ProcedureExecution`, with no number-kind or direction restriction. Both alternatives cover those claims. The original one-way path remains. |
| Seven integer `5.MD.A.1-convert-within-system` targets | Unit-equivalences / to-smaller | 7 | 7 | The new integer invariant supplies the requested kind; unit-pair and Ability claims are preserved. The original bidirectional integer path remains. |

Target IDs describe their provenance; they do not add unexpressed matching constraints.
Accept the additional paths under the current conjunctions, subject to implementation and
render checks. If an actual task-evidence defect is found, isolate it as a decision rather
than editing targets or inventing a routing restriction to make counts match.

Local review evidence is in `temp/measurement-split-plan/matching-review.json` (SHA-256
`a3d8b79aaa8b2c3a5f7fe958348427a4eecdebc540a7f9fac9042d9bf646572f`), with
`matching-review.ts` and the scratch nominal-type fixture. This section preserves the durable
result and exact proposed transformation; scratch files are not production implementation.
Regenerate the review from the then-current catalog before implementation, as the working
tree includes independent ongoing changes.

For that comparison, require set inclusion of all previously covered target IDs, not equality
of old module tuples. Check the successor table by target, unit pair, profile and learner task;
report retired IDs, mapped successors and additional routes separately. Additional routes
must cover the complete target conjunction, admit valid configurations and expose the claimed
evidence in both modes. Do not introduce grade gates, target-ID routing, arbitrary number-kind
exclusions or extra participation requirements simply to preserve historical match counts.
Inspect broad targets explicitly: the two execution leaves have the same Ability, so both may
provide legitimate paths without a new task-routing label.

### Behavior, identity and backlog accounting

Preserve the sequence family: start uniformly from integers 2 through 9, retain five successive
larger values, and multiply by the unchanged pair factor. Preserve the numeric family: choose
two distinct larger values from the existing eight whole-number candidates or 75 fractional
candidates, and retain exact hundredths arithmetic. Test every unit pair and both numeric
profiles. A decimal conversion can have an integral smaller-unit result; it must still expose
the nonintegral larger-unit value where the decimal claim applies.
Keep validators specific to their contracts: a sequence can reach larger value 13, so the
numeric-equality formatter's display bound must not accidentally truncate its supported cases.

Preserve each family's supported cases and draw probabilities. A new numeric producer need
not generate and discard the old unused integer sequence or consume a dummy random draw.
New IDs already change seeds; old-to-new PRNG continuation and byte-identical generated images
are not promised. Keep existing task components, wording, answer placement and formatting;
use matched payload fixtures to verify rendering separately from new sample identities.
Additional routes and alternatives can also change per-target allocation and the dataset's
overall task distribution. Quantify those changes in the migration report rather than claim
that global sampling remains unchanged.

Do not rename old replay receipts or relabel old rows as though new modules generated them.
Bind new IDs, sources and contracts through the existing artifact/cache identity mechanisms;
verify deterministic replay within each new identity. Keep the current immutable dataset until
a successful pipeline-generated successor is accepted.

The expected repair concerns the **21 original number-kind omissions** on legacy executions,
derivations and tables. They become ordinary, matching-capable `IntegerNumbers` declarations.
Map their findings to the successors and validate actual resolved labels before crediting
closure. A deleted module ID is not itself a repaired finding. Additional matches can create
additional selections and obligations, so do not assume a final total of `385 - 21` merely
from the declaration change. Report original requirements repaired, carried-forward gaps,
newly admitted obligations and the new effective total separately. Keep the historical RB-M1
counterfactual below as history; this proposal replaces its unresolved legacy-profile approach.

### Approved implementation checkpoints

1. **Establish contracts and shared helpers.** Capture the fresh complete catalog, target
   hashes, admitted configurations, affected rendering fixtures and existing dirty paths.
   Add the two concrete problem types; extract pure shared
   math/render helpers without changing active behavior. Check types and existing tests before
   independent producer/view work. A temporary old type may remain solely for still-active
   modules during this checkpoint; it is removed in the migration checkpoint.
2. **Migrate the complete producer/consumer family.** Add and typecheck the new view-map
   contracts before role work diverges. Introduce the two generators and two
   execution leaves, narrow derivation/table types, apply ordinary number-kind declarations,
   and retire the old generator/execution view and optional payload branch together. Preserve
   the generic-unit-scale derivation route. Include generator/spec tests and both leaf
   checklists. Commit only after integrated types, ownership, matching and focused behavioral
   checks pass; a partially disconnected family is not a checkpoint.
3. **Verify migration and reconcile the backlog.** Run the full matching/configuration
   comparison, review every additional path, verify rendering and replay, and run the fresh
   source dependency audit. Update this plan and the progress ledger with measured closures,
   introduced requirements, remaining counts and evidence. Resolve migration regressions before
   the checkpoint commit. This is not authorization for unrelated structural changes.

Validation must include:

- Unchanged target source hashes and normalized conjunctions; zero lost covered targets;
  successors for all 35 old family selections; retention of the generic producer's consumers.
- Exhaustive review of the seven sequence configurations and fourteen numeric configurations,
  plus every newly admitted selection. Finite candidate domains support exact arithmetic and
  positive/nonzero proofs; sampled images alone cannot establish universal label claims.
- Generator and spec tests for invalid/missing configuration, all unit pairs, whole/decimal
  boundaries, distinct equality values, label ownership and deterministic generation. View
  tests and question/solution fixtures cover all four consumers and the generic derivation
  member. Re-run `npm run check:types`, `npm run check:generator-view-specs`,
  `npm run check:labels`, `npm run check:docs`, and `npm run test:coverage`.
- The unchanged annotation evaluator and strict gate, including the complete Area allowlist:
  a nonempty Area set whose every member is within Arithmetic, IntuitiveMathematics or
  FormalMathematics. Preserve the integer-only digit qualification. Do not broaden graph
  obligations or add range-policy/representation-completeness work to make this split pass.
- Actual resolved annotations and complete source-audit reconciliation. Canonical regeneration,
  authoritative graph rebuild and VQA remain at the agreed source-readiness checkpoint; preview
  fixtures and a successful matching review do not establish final dataset acceptance.

The user confirmed this two-producer/two-execution-leaf boundary, ordinary matching-capable
number-kind declarations and the reviewed migration consequences. New splits elsewhere
require their own justification and confirmation.

Planning verification: independent contract and migration reviews completed;
`npm run check:docs` passed with five unavailable external-document fetch warnings, and
`git diff --check` passed. Only this plan changes in the documentation checkpoint.

### Split checkpoint 1 — contract foundation

Commit `214d9b05` adds the concrete sequence and numeric-values types before changing active
consumers. It extracts the existing samplers into category helpers and the
table renderer into a pure shared component. The existing generator still draws its sequence
before numeric examples, preserving this checkpoint's configurations, payloads and random
continuation. Existing target declarations and active matching capabilities are unchanged.
The new producer/view paths become active together in checkpoint 2.
The prospective view mappings typechecked during contract preparation, but the catalog validator
correctly rejects entries without discovered leaves. Keep them out of the foundation commit;
add and typecheck them again at the start of checkpoint 2 before parallel role implementation.

The immutable baseline records all seven target source hashes and the current dirty paths.
The foundation preserves all 1,013 covered targets, 1,195 tuples and 1,263 admitted selections.
All 88 payload/PRNG probes and 288 exact rendered-markup fixtures match the baseline. A further
384 conversion-story probes preserve configuration, labels, payloads and random continuation.
Shared-builder tests exhaust all 56 sequence outcomes and 39,242 ordered numeric outcomes
across the seven pairs; helper and old-generator coverage is 100%. Local evidence is under
`temp/measurement-split-implementation/`.

Checkpoint validation passes types, spec ownership, documentation and independent review.
Full coverage passes **849 suites / 6,692 tests**, including every generator coverage threshold.
The coverage workflow used four workers after a sandbox transform-cache failure and a
default-worker timeout; no validation was disabled.

### Split checkpoint 2 — integrated producer and view migration

Commit `2be5fa36` completes the coordinated source migration.

`measurement-unit-equivalences` now supplies the sequence contract with invariant
`IntegerNumbers`; `measurement-conversion-values` supplies required numeric equalities with
ordinary `integer` / `decimal` choices. The old generator and execution leaf are retired.
The two fixed execution leaves reuse existing markup, with derivation accepting generic or
sequence payloads and table accepting only sequences. No inference or automatic completion
was introduced. Numeric generation no longer draws a discarded sequence.

The unit-pair schema is shared with conversion stories through `conversion-schema.ts`;
all 384 story preservation probes pass. Both new generators retain the exact candidate
domains, pair facts and per-profile selection algorithm. Target sources, Area policy and
range-policy exclusion remain unchanged. Required-field validation is specific to each
payload contract and rejects missing/sparse rows or equalities before rendering.

Real catalog verification confirms **1,013 covered targets, 1,209 tuples and 1,284 selections**,
with all 35 old family selections mapped to successors. The expected 14 additional tuples
and 21 selections are exactly those reviewed above. All 56 family selections have ordinary
matching-capable annotations and no non-range gaps or ownership conflicts. Unaffected
selection semantics are unchanged.

All 288 same-math rendering comparisons are byte-identical. The 56 new selections pass
deterministic replay and question-to-solution reuse; five retired-ID/stale-plan groups reject
replay through the new catalog. New sample seeds change as expected. The fresh audit verifies
21 original number-kind repairs, zero new non-range requirements and **364** remaining
requirements; checkpoint 3 records the consolidated acceptance and backlog reconciliation.

Integrated types, ownership, label validation, documentation and the routing regression pass.
Full coverage passes **851 suites / 6,713 tests** and every generator threshold; both new
generators have 100% scoped coverage. Independent generator and view reviews found no
actionable issues. Native target previews also render successfully; their visual review and
the final source/stored accounting are recorded in checkpoint 3.

### Split checkpoint 3 — acceptance and backlog reconciliation

The real catalog and runtime checks confirm the proposed migration without changing any of
the seven target source files. All 35 old selections retain their designated task/configuration
successor; all 1,013 targets remain covered. Additional matches are accepted exactly as reviewed,
without target-ID restrictions or changes to the matcher.

An actual pre-dedup candidate run over the 35 affected targets uses the existing defaults
(one instance per tuple and validation ratio 0.25). It produces **88 → 126** candidates:
training question/solution counts **35/35 → 49/49**, validation counts **9/9 → 14/14**.
All candidates are valid, with zero errors, null results or retries. The additional routes
contribute 36 candidates; changed validation assignment among successor identities contributes
the other two. The added-route mix is 12 decimal and 10 integer bidirectional candidates on
the broad Grade 4 targets, plus 14 sequence candidates on Grade 5 integer targets. This is
measured candidate allocation, not a prediction of final canonical counts after deduplication.
Evidence is in `temp/measurement-split-implementation/pre-dedup-allocations.json`.

| Measure | Before split | Verified after split |
|---|---:|---:|
| Source non-range requirements, raw / distinct | 385 / 385 | 364 / 364 |
| Source selections with non-range findings | 305 | 284 |
| Remaining number-kind requirements | 29 | 8 |
| Original requirements repaired / new non-range requirements | — | 21 / 0 |
| Active dependency scopes | 26 | 25 |
| Stored findings, raw / distinct | 2,542 / 2,528 | 2,542 / 2,528 |

The remaining source facets are zero 173, operand digits 111, fraction magnitude 49,
sign 23 and number kind 8. Conflicts, invalid contexts, row/contract errors, incomplete
enumerations and pending/invalid inference remain zero. The existing twelve exhaustive
inference selections are unchanged; this family uses ordinary declarations only.

The raw report's total missing count stays at 4,321 because the 21 additional selections
also introduce 21 report-only range-presence assessments (source range count 450 → 471).
Those assessments are excluded from this initiative's backlog; no range label, range policy
or validation exemption was added. The complete Area-policy hash remains
`5d84db382ffd8c83761470d4d341df2ee0365eee3eca9d93d97e28c339ef747b`.

Verification includes 56 current-identity replays, 56 question-to-solution reuse checks,
112 runtime static renders, 288 byte-identical same-math render comparisons and 384 unchanged
conversion-story probes. Five real target debug runs produced 22 native preview images,
covering both new leaves, sequence derivation/table and generic derivation. Visual review
checked both modes, answer withholding, arithmetic, unit notation and clipping. These local
previews are supplementary evidence; they are not canonical dataset or Gemini VQA acceptance.

Types, ownership, labels, documentation, integration tests and full coverage pass. Independent
contract, generator and view reviews found no actionable issues. Runtime source is unchanged
after checkpoint 2, so its **851 passing suites / 6,713 tests** remain the final coverage result.
Both new generators have 100% scoped statements, branches, functions and lines.

The dataset generation remains
`cada54596eb7b8fd3dc3dd293c5576d9ec8d6fa0f952134a356e1b462058f4c2`; stored artifacts and VQA
caches were not rewritten. Canonical regeneration, authoritative graph rebuild and VQA still
wait for the remaining 364 source requirements and the separate reasoning-view content defect.
The [progress ledger](label-dependency-progress.md#measurement-split-acceptance-2026-10-29)
records RB-M1-D1 as complete and leaves 28 open scopes including the content defect and two
acceptance scopes. Representation completeness remains separate.

Local evidence: `temp/measurement-split-implementation/migration-acceptance.json` (SHA-256
`e203147e0f2cd5ac71f7d15cc930742cc3b445cd9c54d5219cdd05e5800b9b6c`),
`audit-reconciliation.json`, `after-audit/`, coverage logs and five `render-*.log` records.
The saved baseline preserves unrelated working-tree changes; checkpoint commits include only
the migration and its documentation.

## Agreed direction: conditional notation dependencies

**Implemented on 2026-10-28.** The graph narrows the overly broad numeral/base dependencies.
Completeness of representation labels remains a separate design question. This supersedes
the earlier proposal to require `NumberRepresentation`
whenever a numeric context is declared; that replacement obligation was not adopted.

The graph changes; the pure evaluator and shared strict-gate semantics remain unchanged.
The before/after audit retires **38 requirements**, reducing source findings from **429 to 391**.
This is policy reclassification, with **zero label repairs and zero new distinct gaps**.

The necessary-evidence re-review closes 23 findings without changing policy: thirteen explicit
or necessarily required zero values and ten digital-construction numeral/base requirements.
The visible request to build a digital time establishes its required notation even with blank
digit slots. This follows the installed ontology's content-evidence rule; it does not require
copying labels from a solution into its question. The
[checkpoint](label-dependency-progress.md#necessary-mathematical-and-notation-evidence-re-review)
records source proof and preservation.

The remaining notation problem cannot be solved by adding Arabic numerals everywhere:

| Scope before narrowing | Requirements retired | Evidence and remaining work |
|---|---:|---|
| Object-only conservation, comparison, matching and sorting | 20 | Ten selections display object quantities without written count symbols or positional places. Numerals and Base10 are not justified. |
| Analog-clock reading | 10 | Five questions show an unnumbered dial and a generic response field. They do not require the Arabic-digit response used in the solution. |
| Rounding-reasoning view | 8 | Numeral evidence is present, but declaring it admits an unsafe new target match: 23+32+45=100 can produce a proposed answer200. The existing rendering guarantee still needs its separate decision; retiring the requirement does not fix it. |

Number kind, numeral system and positional base answer different questions. Integers or
fractions can be involved without written numerals. Numeral systems describe conventional
written representations; not every such system has positional place values. The existence
of quantities therefore does not by itself require either a numeral-system label or a base.

The implemented rules:

1. Remove the blanket `numeralSystem` and `base` assessments from `LD-NUM-01`, retaining its
   other assessments and existing trigger. Do not replace them with a blanket representation
   assessment.
2. Require a base when positive declared evidence establishes positional representation or
   place value, using the reviewed selectors below. Keep the existing decimal-to-base obligation.
3. Keep numeral-omission detection separate. No mandatory numeral-system assessment is added.
   Any future dependency needs an independently declared fact that necessarily establishes
   numeral usage; a rule triggered solely by a numeral label cannot detect that label's absence.

The graph uses existing evaluator mechanisms:

```ts
// Keep LD-NUM-01's existing trigger. Replace only its assessed groups:
assess: ['numberKind', 'range', 'sign', 'zero']

positionalRepresentation: {labels: [
    Scope.RodNumerals, Scope.BaseTenBlocks, Scope.ScientificExponentNotation
]}

// Keep LD-DECIMAL-01; add the other proven positional dependencies:
{id: 'LD-POSITIONAL-01', when: {any: [
    {family: 'positionalRepresentation'},
    {areaWithin: Area.PlaceValue},
    {areaWithin: Area.DecimalNotation}
]}, assess: ['base']}
```

The pinned ontology `0.31.0-pre.58.9231304124e9` defines rod numerals through place values,
base-ten blocks through successive place units, and scientific exponent notation through
scaled powers of ten. `PlaceValue` and `DecimalNotation` Areas independently establish
positional usage. The existing `DecimalNumbers` family rule includes its precision descendants.

`ArabicNumerals` describes the digit symbols 0–9, so it alone does not establish positional
usage. Its `translates Base10` relation is not an implication; Roman numerals also have that
relation. Arabic digits with an independent positional declaration acquire the base requirement
through that declaration. Generic physical/visual/spatial representations, Roman numerals,
an abacus or an analog clock alone do not establish positional place values. Any eligible
numeric-base label satisfies the existing presence facet; this checkpoint adds no value
inference, default Base10 label, or base-specific conflict policy.

Number-kind, sign, zero, fraction and operand obligations retain their own conditions. Preserve
the complete Area allowlist, integer-only digit qualification and range-policy exclusion.
No adapters, automatic completion, payload classification or per-view exceptions are introduced.

### Separate question: representation completeness

How to detect every applicable but undeclared representation remains open. A mixed task can
contain both objects and written numerals. `PhysicalNumbers` does not say that numerals are
absent, and an absent numeral label supplies no evidence that no numerals occur. Requiring
one `NumberRepresentation` family member would not establish that all coexisting
representations were annotated, so it is not adopted as a general solution.

Future work may identify independent positive triggers that establish a particular
representation, or establish a justified applicability contract. It must distinguish number
kind from written notation, review both pure and mixed cases, and avoid relying on hidden
metadata. Source review can investigate omissions; VQA of supplied labels must not be claimed
to exhaustively find undeclared ones. No ontology additions or new representation requirement
are authorized by this plan refinement.

The previous `NumberRepresentation` proposal's read-only simulation, **429 → 406** source
gaps and **4,012 → 3,212** distinct stored gaps, is superseded. It remains historical scratch
evidence in `temp/label-dependency-decisions/representation-counterfactual.json`, not a forecast
for this narrower direction. Do not reuse those counts or count removed obligations as
additive label repairs. The known reasoning-view rendering defect remains open even if a
dependency rule no longer reports its numeral omission.

### Implementation and validation checkpoint

Regression coverage includes object-only, mixed, Roman, Arabic-only, decimal, rod, block and
scientific-notation contexts, both positional Areas, missing bases, absent numeral labels,
and unchanged Area/integer/range boundaries. Integration and orchestration fixtures use
independent positional evidence for missing-base failures. The evaluator still reads only
annotations and ontology membership and never adds labels.

The fresh audit is bound to policy
`de3acb553955484a3f8452b6fb149a079777ba3985f042a113fd23a402a50d1c`:

| Measurement | Before | After |
|---|---:|---:|
| Source distinct / raw non-range findings | 429 / 429 | 391 / 391 |
| Source selections with findings | 329 | 311 |
| Stored distinct / raw non-range findings | 4,012 / 4,146 | 2,528 / 2,542 |
| Stored samples with findings | 1,332 | 1,282 |

All 1,263 selections (848 eligible), 1,195 matched tuples and 2,808 stored samples (1,884
eligible) are unchanged. All 4,071 subjects retain their annotations, resolved Areas,
configuration/plan identity and provenance. Other facet assessments, conflicts and context
results are identical. Source retirement is 23 numeral-system and 15 base requirements;
stored retirement is 830 numeral-system and 654 base requirements, counted distinctly.
Neither count is a label repair. There are no new distinct findings, conflicts, invalid
contexts, incomplete enumerations or contract errors. Raw counts also change when a
duplicate rule assessment disappears; they are not a measure of separate repaired labels.

Exact accounting, ownership and preservation evidence is under
`temp/label-dependency-narrowing/`; the durable checkpoint and validation results are in the
[progress ledger](label-dependency-progress.md). Full regeneration still waits for the agreed
source readiness conditions, including resolution or explicit user-approved disposition of the known
reasoning-view content defect. Representation completeness remains separate. This checkpoint
does not approve reasoning rendering changes, clock-mode architecture, zero ownership redesign
or new mathematical sampling profiles.

## Scope

Use declarative TypeScript data and the exact installed `edugraph-ts` ontology. Dependency
edges require annotation groups; conflicts identify incompatible annotation claims. The
validator does not choose label values or mutate annotations.

The motivating analysis is in the sibling `edugraph-classify` documents
`UPSTREAM-LABEL-COMPLETENESS-20261003.md` and `UPSTREAM-ANNOTATION-HANDOFF-20261003.md`.
Those describe older snapshots; current identifiers and semantics come from this repo's
pinned ontology. There is no runtime dependency on a sibling repo or graph database.

Targets remain partial competency requests. Validate complete resolved generator/view
annotation sets and actual stored annotations. Do not alter targets, matching policy,
configuration, random draws, or images inside dependency validation. The separately
approved M4 generator work below adds explicit width choices before sampling; validation
still only checks annotations and never derives or completes them from generated values.

**Range-policy work is excluded.** The existing range-presence check remains report-only.
Do not recompute bounds, change thresholds or endpoint semantics, choose stronger ranges,
or rewrite range labels.

## Agreed Area allowlist

Apply the policy when the complete involved Area conjunction is nonempty and every Area
is a transitive structural descendant of at least one of:

- `Area.Arithmetic`
- `Area.IntuitiveMathematics`
- `Area.FormalMathematics`

Use all invariant and selected generator/view Areas. A path to any allowed root is enough,
even if the Area has other ancestors. Do not choose a primary Area, union alternative
schema choices, add an Arithmetic anchor, or introduce explicit algebra exclusions.
Organizational roots are selectors, never emitted annotations.

`AlgebraicExpression + Addition` is intentionally eligible; adding `EquationSolving` or
`AlgebraicModeling` puts the conjunction outside the allowed union. Empty Area sets,
unknown labels and ineligible labels are contract errors.

## Integer operand-digit qualification

The global Area allowlist above is unchanged. Within it, only the operand-digit obligation
has an additional qualification. It requires all three of:

- at least one complete resolved Area structurally within `Area.ArithmeticOperations` or
  `Area.IntegerArithmetic`;
- a nonempty set of declared number-kind labels, all structurally within `Scope.IntegerNumbers`
  after excluding the `Scope.DecimalNumbers` representation branch from this qualification;
- an operand-count or actual operand-digit descriptor.

This is a positive integer-context check. Fractional, decimal-only, other mixed, and
missing-number-kind annotations do not trigger a digit requirement. A missing number kind
still produces the existing numeric dependency finding; it is not inferred from an Area or
payload. Integer annotations outside the two arithmetic branches likewise do not trigger
operand-digit enforcement. Operand-count, numeric, fraction, decimal and conflict checks
keep their own existing triggers.

`DecimalNumbers` describes base-ten representation, including whole-number notation. An
explicit integer claim therefore retains the digit obligation alongside that representation.
Ignoring decimal representation for this qualification never establishes an integer claim;
the remaining selected number-kind family must be nonempty and entirely integer.

Both Area and number-kind qualification are necessary with the installed ontology. Generic
`Addition` and `Subtraction` belong to `ArithmeticOperations`, not `IntegerArithmetic`.
Conversely, integer-branch standard-algorithm Areas are also used by the decimal
addition/subtraction generator. Area membership alone would either omit the measurement
integer cases or enforce digit counts on decimal contexts.

The digit facet accepts value-bearing width descriptors: single/multiple-digit smallest
operand, largest operand, dividend and divisor, including their capability specializations.
It does not accept the four role-group nodes as completed classifications. An existing
truthful integer-role descriptor on a fractional or decimal task is retained; absence of
such a descriptor is simply outside the integer-only digit obligation. No label is added,
removed or inferred by this qualification.

## Graph markup

The graph is authored in `src/validation/label-dependencies.ts`:

```ts
import {Area, Scope} from 'edugraph-ts/generated';
import type {LabelDependencyGraph} from '../types/label-dependencies.ts';

/** Repo-local assessment obligations. Grouping roots never become annotations. */
export const labelDependencies = {
    version: 1,
    context: {
        allAreasWithin: [Area.Arithmetic, Area.IntuitiveMathematics, Area.FormalMathematics],
        requireArea: true
    },
    facets: {
        numeric: {root: Scope.NumericAbstraction},
        numberKind: {root: Scope.NumericSpace},
        numeralSystem: {root: Scope.Numerals},
        positionalRepresentation: {labels: [
            Scope.RodNumerals, Scope.BaseTenBlocks, Scope.ScientificExponentNotation
        ]},
        base: {root: Scope.NumericBase},
        range: {root: Scope.NumericRange, check: 'presence-only'},
        sign: {root: Scope.NumericSign},
        zero: {root: Scope.NumericZero},
        operandCount: {root: Scope.OperandCardinality},
        operandDigits: {labels: [
            Scope.SingleDigitSmallestOperand, Scope.MultipleDigitSmallestOperand,
            Scope.SingleDigitLargestOperand, Scope.MultipleDigitLargestOperand,
            Scope.SingleDigitDividend, Scope.MultipleDigitDividend,
            Scope.SingleDigitDivisor, Scope.MultipleDigitDivisor
        ]},
        fraction: {root: Scope.FractionNumbers},
        fractionMagnitude: {labels: [Scope.ProperFractions, Scope.ImproperFractions]},
        decimal: {root: Scope.DecimalNumbers},
        referenceFrames: {root: Scope.ReferenceFrameComplexity}
    },
    rules: [
        {id: 'LD-NUM-01', when: {any: [{family: 'numeric'}, {family: 'numeralSystem'},
            {family: 'operandCount'}, {family: 'operandDigits'}]},
            assess: ['numberKind', 'range', 'sign', 'zero']},
        {id: 'LD-POSITIONAL-01', when: {any: [
            {family: 'positionalRepresentation'},
            {areaWithin: Area.PlaceValue},
            {areaWithin: Area.DecimalNotation}
        ]}, assess: ['base']},
        {id: 'LD-OPERANDS-01', when: {any: [{family: 'operandCount'}, {family: 'operandDigits'}]},
            assess: ['operandCount']},
        {id: 'LD-OPERANDS-02', when: {all: [
            {any: [{areaWithin: Area.ArithmeticOperations}, {areaWithin: Area.IntegerArithmetic}]},
            {familyWithin: {family: 'numberKind', root: Scope.IntegerNumbers, ignore: [Scope.DecimalNumbers]}},
            {any: [{family: 'operandCount'}, {family: 'operandDigits'}]}
        ]}, assess: ['operandDigits']},
        {id: 'LD-FRACTION-01', when: {family: 'fraction'}, assess: ['fractionMagnitude']},
        {id: 'LD-DECIMAL-01', when: {family: 'decimal'}, assess: ['base']}
    ],
    conflicts: [
        {id: 'LD-ZERO-CONFLICT-01', facet: 'zero', labels: [Scope.NumbersWithZero, Scope.NumbersWithoutZero]},
        {id: 'LD-SIGN-CONFLICT-01', facet: 'sign', labels: [Scope.NumbersWithNegatives, Scope.NumbersWithoutNegatives]},
        {id: 'LD-FRAME-CONFLICT-01', facet: 'referenceFrames',
            labels: [Scope.SingleFrameOfReference, Scope.MultipleFramesOfReference]}
    ]
} as const satisfies LabelDependencyGraph;
```

Family roots select eligible structural descendants. Explicit label groups also accept
capability specializations. Neither mechanism emits grouping roots as annotations.

`any` and `all` combine annotation conditions. `areaWithin` checks the complete resolved
Area conjunction for a descendant of its named root, including that root structurally;
it does not add the root as a label or replace the global all-Area gate. `familyWithin`
requires a nonempty selected family whose every member is structurally within its named
root. Its optional `ignore` list excludes members under explicitly named structural roots
only from this qualification. It cannot succeed vacuously when the family is absent or
every member is ignored. The ignored labels remain annotations and participate in all
other facet checks. These selectors use only annotations and ontology relations.

The six obligations are:

| Rule | Annotation trigger | Required groups |
|---|---|---|
| `LD-NUM-01` | Numeric Scope, numeral system, operand count, or operand digits | Number kind, sign, zero, plus report-only range presence |
| `LD-POSITIONAL-01` | Rod numerals, base-ten blocks, scientific exponent notation, or an Area within Place Value / Decimal Notation | Numeric base |
| `LD-OPERANDS-01` | Operand count or operand digits | Operand count |
| `LD-OPERANDS-02` | Operand count or operand digits, an arithmetic-operation/integer-arithmetic Area, and exclusively integer number-kind annotations | Operand digits |
| `LD-FRACTION-01` | Fraction annotations | Proper/improper magnitude |
| `LD-DECIMAL-01` | Decimal annotations | Numeric base |

Zero presence/absence, negative presence/absence, and single/multiple reference-frame
claims are explicit conflict groups. Other facets can legitimately contain multiple labels:
for example, a task can contain both proper and improper fractions or several operand counts.

Unit/nonunit fraction descriptors do not exhaust fractions, and the cataloged decimal
precisions stop at thousandths. These cannot be blanket completeness requirements. Written
explanation and reference-frame obligations also need a sound annotation trigger before
being added to this graph. Content inference is outside the validator.

## Evaluator and audit

`createLabelDependencyEvaluator().evaluate(labels, resolvedAreas?)` reads only annotations
and ontology membership. It returns context (`eligible`, `outside_policy_scope`, or
`invalid_context`), present/absent rule triggers, satisfied/missing group assessments,
conflicts and contract errors. Missing groups do not imply their correct member or an
opposing claim.

The audit enumerates complete admitted label assignments within the existing bound and
reads both splits of one immutable dataset snapshot. For each row it checks sample-key
identity and recovers authoritative resolved Areas from the recorded generation selection.
It never executes generators, reconstructs mathematical payloads or inspects image pixels.

Reports retain target/generator/view/sample/split/mode provenance and target associations.
The policy hash binds the graph, evaluator and relevant ontology records. Deterministic JSON
and Markdown are written only under `temp/label-dependencies/<spec>/`.

```bash
npm run audit:label-dependencies -- --spec=ccss
npm run audit:label-dependencies -- --spec=ccss --strict
```

The default command is report-only. Strict mode rejects missing non-range groups and
conflicts in every eligible actual sample, invalid contexts, structural annotation/row
errors, incomplete selection enumeration and missing/empty snapshots. Static selection
omissions remain advisory; selection conflicts and invalid contexts still fail. This is
an explicit rollout distinction, not an exception based on producer or payload support.

The same gate runs at the canonical artifact boundary before duplicate/retry acceptance,
rendering, fallback publication and retained target association; in dataset validation
before cached/live VQA; in repository checks; and before union-source replacement.
Pure draw helpers remain available for diagnostics. VQA independently checks whether an
exercise supports supplied labels.

## Scope cleanup

The initial implementation mistakenly introduced mathematical evidence extraction and
automatic label enrichment. This cleanup removes the adapters, optional payload-replay
command path, generation-time additions/replacements, extra annotation receipts, and their
special source/ontology/image identity tracking. The earlier implementation history remains
in Git rather than in active design documentation.

Generation emits invariant and resolved schema labels only. It does not infer operand
digit profiles, zero participation or property-law labels from a sampled payload. The
simple declaration fixes for counting articulation and Arabic numerals remain ordinary
module declarations.

Existing generated snapshots and passing VQA records are not rewritten or regenerated by
this cleanup. Their previously reviewed annotations remain historical data; old extra row
metadata is ignored by the generic row reader. New generation no longer emits that metadata.
Changing the generation machinery requires an authoritative graph rebuild before further
incremental generation.

One earlier repair depended on a special parity zero replacement. The stored even-parity
samples retain their corrected labels. Source checkpoint `3993827f` now removes the inherited
zero-absence declaration through ordinary ownership: common counting quantities are zero-neutral,
the selection producer explicitly retains its nonzero count claim, and the four positive-count
basic projections declare zero absence with corresponding payload guards.

Parity declares neither zero descriptor. Even counts expose an empty remainder, one object
exposes empty groups, and larger odd counts expose positive groups and remainder one. Neither
claim is an invariant, so future parity annotations report missing zero classification rather
than inferring a replacement. No schema field, adapter or post-draw completion is introduced.
The existing parity targets and every other production target continue to match unchanged.

## Scope-cleanup audit baseline (2026-10-27)

This section records the scope-cleanup checkpoint, not the current repair inventory.
Use the [refreshed backlog](#consolidated-declaration-backlog-2026-10-28) for present totals.
The immutable snapshot at that checkpoint is
`cada54596eb7b8fd3dc3dd293c5576d9ec8d6fa0f952134a356e1b462058f4c2`.
It contains 2,808 samples; 1,884 satisfy the Area allowlist. The label-only audit has
4,318 non-range rule/facet failures across 1,332 samples, with zero conflicts, invalid
contexts or structural row errors. There are 4,184 distinct sample/facet gaps because
134 missing-base requirements are activated by two rules.

| Missing facet | Distinct samples |
|---|---:|
| Zero participation | 1,082 |
| Numeral system | 830 |
| Numeric base | 788 |
| Sign | 616 |
| Operand digits | 490 |
| Number kind | 222 |
| Fraction magnitude | 130 |
| Operand count | 26 |

These counts overlap and identify missing groups, not the correct additions. Next repairs
should review invariant declarations and existing schema annotations by complete family.
Before adding a label, check ownership, truth across supported variants and projections,
and newly activated dependencies. Do not use storage types or absent opposing labels as
proof. New positive capabilities can admit additional matching tuples and require review.

Keep targets, the Area allowlist and range policy fixed. Verify declaration/spec contracts,
unit/integration tests and coverage, matching differences, canonical data/seed/fingerprint/
image preservation, and changed-label VQA for actual content repairs.

## Verification

Code checkpoint `acc3f3bb` removes the misunderstood-scope machinery. Verification on
2026-10-27 confirms:

| Check | Result |
|---|---|
| Complete suite | 835 files / 6,096 tests pass. |
| Generator coverage | Every generator meets the existing coverage thresholds. |
| Evaluator and generic gate | 99 tests; 100% statements, branches, functions and lines. |
| Audit and inspection | 40 tests including real matched declarations; 100% statements/functions/lines and 97.22% branches. |
| Generation/manifest regressions | 35 tests pass; selected annotations, replay origin and solution fallback are preserved. |
| Type and documentation checks | Pass; only five existing external-document fetch warnings. |
| Core-result comparison | All 4,020 prior subjects have identical annotation contexts, group outcomes and conflicts. |
| Strict snapshot audit | Same 4,318 failures across 1,332 samples; 1,884 eligible samples checked. |
| Audit determinism | JSON and Markdown are byte-identical across two runs. |
| Obsolete command option | The removed payload-evidence option exits with an unsupported-option diagnostic. |
| Repository gates | Six pass; the annotation dependency gate fails for the known omissions. |
| Artifact preservation | Immutable snapshot pointer, existing annotations, images and VQA cache remain unchanged; no regeneration or Gemini calls. |

Local verification records are under `temp/annotation-scope-cleanup/`. Earlier scoped passes
did not establish annotation completeness for the entire dataset. The strict repository gate
continues to report the known missing requirements until ordinary label repairs address them.

## Parity declaration verification

Checkpoint `3993827f` fixes the inherited zero-absence declaration without changing schema
choices or mathematical generation. `NumbersWithoutZero` belongs to the four nonempty basic
projections, with ordinary positive-count payload validation; the selection producer retains
its previous claim explicitly. Parity advertises neither zero descriptor and does not match
an explicit request for either one. Its unresolved zero group is an annotation finding,
not an inferred replacement claim.

| Check | Result |
|---|---|
| Full test suite | 836 files / 6,120 tests pass; every generator meets its coverage thresholds. |
| Focused counting/parity regressions | 85 tests pass across nine files. |
| Positive-count payload guard | 22 cases; 100% statements, branches, functions and lines. |
| Target preservation | All 1,013 normalized CCSS target conjunctions unchanged. |
| Matching preservation | All 1,180 semantic tuples unchanged; zero added or removed. |
| Counting-plan comparison | All 14 plans checked; only the two parity selections lose zero absence. |
| Determinism | All 40 stored counting origins reproduce their data, configurations, prepared PRNG state, random continuation and content/task fingerprints. |
| Other counting annotations | Unchanged for 26 nonparity basic and 10 selection samples. |
| Future parity annotations | Four compared draws omit zero absence and infer no replacement; empty groups/remainders remain represented by the unchanged view. |
| Source contracts | Type, ownership/spec, label, documentation and standards checks pass. |
| Dependency audit | Existing snapshot retains 4,318 strict findings; two additional source-selection zero omissions remain advisory. No conflicts or incomplete tuples. |
| Scope preservation | Area allowlist, range schema/policy, targets, sampler and pipeline unchanged; no adapters, automatic completion, dataset regeneration, cache edits or Gemini calls. |

Comparison records and test logs are under `temp/parity-declaration/`; positive-count coverage
is under `temp/parity-declaration-fix/positive-count-coverage/`. The immutable dataset pointer
remains the snapshot recorded above. Canonical regeneration of parity still requires an
explicitly reviewed zero-classification declaration strategy; this fix removes the false
invariant without hiding that remaining dependency.

## First measurement declaration batch

Checkpoint `e0b128e5` adds only invariant declarations to the two reviewed families:

| Owner | Added labels | Reason |
|---|---|---|
| `measurement-number-line` generator | `NumbersWithZero`, `NumbersWithoutNegatives` | Every exact tick lattice starts at zero and progresses through nonnegative values. |
| `measurement-number-line` view | `ArabicNumerals`, `Base10` | Both modes label the zero endpoint and render values using decimal digits, fractions or decimal notation. |
| `measurement-conversion-problems` generator | `NumbersWithoutZero`, `NumbersWithoutNegatives` | Source quantities, conversion factors, converted values, additional amounts and totals are strictly positive. |
| `measure-conversion-problems` view | `ArabicNumerals`, `Base10` | Stories, equivalences and solution equations use decimal digits. A unit conversion factor such as 60 is not a numeral base. |

No schemas, resolvers, sampling, rendering, pipeline code, target declarations, Area roots
or range rules change. A zero digit in a positive amount such as `0.25` is not a separate
zero-valued quantity. There are no adapters or post-generation additions.

The exact comparison of all 24 existing family plans and 70 stored draw origins preserves
selected choices, typed configurations, prepared PRNG state, random continuation, payloads
and content/task fingerprints. Future emission adds exactly four labels per existing sample.
Reevaluating those label sets closes 128 number-line and 190 conversion-story non-range
assessments: **318 → 0**, with no newly missing groups or conflicts. The 280 new annotations
resolve 318 rule/facet assessments because decimal base is checked by two rules.

All 1,013 normalized target conjunctions remain unchanged. Positive capability expansion
retains every existing match and adds two supported matches, bringing the semantic tuple
count from 1,180 to 1,182. These use the existing Grade 6 nonnegative fraction and decimal
rational-positioning targets, `6.NS.C.6c-rational-numberline-positioning~936ac89c` and
`6.NS.C.6c-rational-numberline-positioning~3046c66c`. Their requested point lies on the
unchanged nonnegative number line. All five unit fallbacks, both modes and four draws per
selection pass mathematical validation and the non-range gate (80 draws). They introduce
four train slots before deduplication; this does not promise four additional physical rows.

Stored annotations are not rewritten. A read-only manifest build with the persisted canonical
renderer identity requires 352 affected pairs, including 350 outside the requested two-family
scope. The scope guard rejects a narrow refresh, so this declaration-only batch does not
regenerate the broader dataset, bypass checks, change caches or call Gemini. The stored
snapshot audit consequently retains its 4,318 known strict findings; the source replay proves
the intended 318-finding reduction for these families when the declarations are emitted.

The 29 real-target integration regressions cover the 24 existing Grade 4/5 alternatives and
the two new Grade 6 matches. The seven existing scoped generator/view test files pass
(70 tests), and ownership, type, label, documentation and standards checks pass. The full suite
passes **837 files / 6,149 tests**. Coverage is 98.46% statements, 96.96% branches, 100%
functions and 99.51% lines; every checked generator meets its coverage thresholds. Evidence is under
`temp/measurement-declarations/`, including `baseline.json`, `comparison.json`,
`new-matches-and-scope.json` and `impact-report.md`.

## Broader regeneration attempt

The 352-pair freshness delta compares the complete working tree with the stored dataset;
the measurement declarations do not themselves introduce dependencies on 350 other pairs.
Earlier cleanup commit `acc3f3bb` removed the obsolete `RealizedLabelReceipt` interface from
`src/types/generation-plan.ts`. The source index follows type-only imports and hashes their
source text, so that shared source change alone reaches all 352 persisted pairs. Comparing
the stored and current plans finds 1,044 existing plans whose content hashes are unchanged
and whose only changed field is the input-provenance hash. Other pending changes include
the counting/parity declarations and the measurement batch. Local causal evidence is in
`temp/measurement-declarations/refresh-causes.json`.

After approval to regenerate the complete affected scope, the canonical command
`npm run generate:dataset -- --spec=ccss --rebuild-graph` selected all 352 affected pairs
and passed preflight for all 330 renderer views. Generation then stopped on
`6.EE.A.2a-write-letter-expressions~c3d1497f`, using `algebra-expressions` and
`algebra-expression-write`: its first train question lacks the `LD-NUM-01` base,
number-kind, sign and zero annotation groups. This is within the agreed Area allowlist;
the boundary continues to follow the ontology's Formal Mathematics membership.

The ordinary annotation gate threw before this family's rendering, and the transaction
rolled back the preceding staged work. The immutable dataset pointer and its digest remain
unchanged, so the stored audit still has its known findings. No source repair, target change,
gate exception, adapter, completion, cache update or Gemini evaluation was performed.
The complete execution log is `temp/measurement-declarations/regenerate-affected.txt`.
Regeneration remains blocked on the remaining declaration gaps, independently of approval
for its broader execution scope.

## Repair rollout plan

Status: refreshed on 2026-10-28 after C2b (`62ff0736`). M2, M2b, M3, M4, C1 and C2
are implemented; the current audit replaces the former pre-M2 inventory below. Earlier
verification sections retain their historical counts and policies. Algebra, parity and
legacy conversion decisions remain open.
The agreed Area allowlist and range-policy exclusion above remain fixed, as do the 1,013
normalized target conjunctions. The existing 1,182 semantic matches are the comparison
baseline. Truthful capability additions may admit further matches; review them explicitly
and retain the existing target coverage.

Use the current admitted annotation selections as the working backlog. Their values come
from ordinary invariant declarations and selected schema alternatives. The existing audit
enumerates these assignments without inspecting payloads or rendering images. Source review
and focused tests establish which labels are true; the graph continues to validate annotations
only. No adapter, post-draw completion or producer-specific validator is part of this rollout.

Classify a proposed repair before implementing it:

| Repair class | Required evidence | Action |
|---|---|---|
| Invariant | True for every supported configuration and compatible projection owned by the module | Add an ordinary `generalLabels` declaration at the correct owner. |
| Existing choice | The current schema choice already determines the distinction | Add the truthful label to that existing alternative; prove identical resolved values, admissible configurations and mathematical draws. |
| Decision | The distinction varies within a configuration, depends on the task projection, or lacks a justified ontology meaning | Record concrete examples and a recommendation; agree a normal model/schema or semantic change before implementation. |

Do not treat a missing family as evidence for a particular member. In particular, an
unrequired zero or negative value does not establish its absence. Follow
[SPEC-6](../spec-general.md#spec-6--reuse-shared-resolvers-pass-them-as-references) for
choice/default semantics and [SPEC-8](../spec-general.md#spec-8--no-duplicate-parameterization-across-the-generatorview-pair)
for ownership. Existing configuration distinctions can be annotated without introducing
new sampling behavior; introducing a new mathematical distinction is a separate decision.

### Working checkpoints

1. Review the algebra, parity and legacy conversion decisions early, in parallel with the
   next supported declaration batches. Prioritize shared, proven omissions rather than the alphabetical
   order in which generation first encounters a failure.
2. Implement small related batches from the inventory below. Before each batch, identify
   all compatible producers/consumers, the declaration owner, and any newly activated
   dependency rules. Report remaining gaps explicitly when a batch is intentionally partial.
3. Verify each batch with ownership/type/spec checks and relevant regression tests. Compare
   targets, matches, schema selections and representative stored-origin replays. For an
   annotation-only change, preserve resolved configurations, mathematical data, random
   continuation and content/task fingerprints of existing samples. Inspect every added
   match. Run the full required coverage gate for implementation checkpoints.
4. Re-run the complete selection audit after each batch. Record distinct selection/facet
   gaps, raw assessments and selections with gaps, together with closed and newly introduced
   findings. Commit each coherent repair and its verification notes on this branch. A
   partial batch can reduce facet gaps while leaving the number of incomplete selections
   unchanged; report both metrics.
5. Use zero non-range missing requirements, conflicts, invalid contexts and incomplete
   enumerations across current admitted selections as the readiness checkpoint for another
   full canonical run. Known content defects also require resolution or explicit user-approved disposition;
   retiring a dependency does not repair them. This is a project work criterion, not a change to the report-only
   treatment of pre-draw omissions in the shared validator.
6. At readiness, run the already authorized full affected regeneration with an authoritative
   graph rebuild. Audit the resulting stored annotations, exact target coverage, image
   integrity and train/validation separation; inspect churn and newly admitted matches.
   Refresh VQA only for records needing it, reusing exact passing cache entries, then run
   the strict dataset audit. The stored snapshot is replaced only by a successful transaction.

The agent handles routine source review, implementation, verification and commits. User
checkpoints concern concrete semantic ambiguity or a proposed change beyond declarations;
each decision should include examples, affected labels, a recommended option and its impact.
Broad regeneration is already authorized. A failing label contract remains actionable work,
and this plan proposes no bypass of the shared gate.

### Autonomous execution agreement (2026-10-28)

The user approved autonomous processing of repairs that are provable within the agreed
constraints. Technical difficulty alone is not a reason to defer a repair. Routine evidence
review, declaration edits, validation and checkpoint commits do not need individual user
approval. Execution started with RB-A3. The
[progress and decision ledger](label-dependency-progress.md) records the baseline, verified
closures, newly admitted obligations, deferred child scopes and the next queued batch.

The initial declaration-pass authorization covers truthful additive invariants and labels on existing choices whose
resolved values and behavior remain unchanged. Preserve target conjunctions and existing
coverage, rendering, supported configurations, sampling and random continuation. Review all
consumers of a shared declaration and both question and solution evidence. Preserve the
complete Area allowlist and the current integer-only digit qualification, including C2b's
decimal-representation treatment. Range-policy work remains excluded. Do not add adapters,
automatic completion, payload classification or weaker validation rules.

The separately approved conditional-notation checkpoint narrows blanket numeral/base
requirements as documented above. This specific authorization does not extend to other
policy changes; representation completeness remains a separate design question.

A repair requiring a new semantic interpretation, ontology or evaluator change, or a mathematical
schema/sampling/rendering approach not already reviewed belongs in a decision batch. The user's
2026-10-29 continuation request authorizes reuse of the reviewed finite-profile method for settled
remaining cases, with incidental sampling consequences recorded above. It asks that cases needing
a further approach be documented and skipped while other supported batches continue. This does
not authorize generator/view splits, a new annotation ownership model or broader policy changes.
Record concrete counterexamples, the affected projections and labels, options, a recommendation
and its consequences before requesting that decision. Missing evidence is not permission to
choose a convenient label. Continue independent provable work while a decision remains open.

Generator/view splits are a rare option when a coherent mathematical contract or learner-task
boundary warrants them. Prepare a migration review and obtain explicit user confirmation
before implementation; the [measurement split proposal](#proposed-measurement-generatorview-split-2026-10-29)
records the current case. Additional valid matches are acceptable. Preserve previously covered
targets and document successor paths; do not equate retired module tuples with lost coverage.

For each implementation checkpoint:

1. Capture the current audit, matching/configuration baseline and touched-file state. Reconcile
   intervening changes before editing; preserve unrelated work and stage only owned paths or
   hunks. Review the full declaration ownership and impact scope, including currently gap-free
   consumers and requirements that an added label activates.
2. Establish the invariant or existing-choice proof, implement the additive repair, and run the
   working-checkpoint checks above. A separate agent reviews the evidence, diff and validation
   results before the checkpoint commit. Resolve actionable review findings before committing.
3. Reconcile before/after selections using target, generator, view and preserved mathematical
   configuration lineage. Label additions can change selection/variant hashes without changing
   exercises; hash churn alone is neither a closed gap nor a new one. Retain explicit mappings
   for ambiguous identities and inspect genuinely new matches.
4. Update the ledger with raw and distinct findings, selections still affected, verified gaps
   closed, newly introduced or reopened gaps, exact deferred subsets, evidence and review results.
   Commit the coherent change and verification note on `codex/label-dependency-audit`.

Split an unresolved subset into a named child, for example `RB-A3-D1`, only after identifying
its actual selection/facet scope. Transfer ownership without counting the same gap in both
parent and child or reporting a transfer as closure. Track an open decision topic separately
from gaps assigned to it; the initial three known topics have not yet been fully triaged.
If all remaining work needs decisions, present the consolidated decision queue to the user.

Readiness to start autonomous repairs is distinct from dataset readiness. Deferred gaps remain
part of the outstanding total. **All source gaps, including deferred gaps and newly activated
requirements, must be resolved** before RB-V1; structural/contract errors and incomplete
enumerations must also be zero. Known content defects, including RB-A3-D3, retain their own
resolution or explicit user-approved disposition requirement even after their dependency findings disappear.
The existing full regeneration and selective Gemini VQA
authorization then applies to RB-V1/RB-V2. No regeneration or VQA runs during this preparation.

The reproducible audit command for the historical preparation checkpoint was:

```bash
npm run audit:label-dependencies -- --spec=ccss --output-dir=temp/label-backlog-refresh/audit
```

Its policy hash was `01584d603f3c0b48a0c882f3a0350acc7b0dc511553560e50c390ed52b41122c`;
the implemented narrowing above records the current hash.
The stored generation is `cada54596eb7b8fd3dc3dd293c5576d9ec8d6fa0f952134a356e1b462058f4c2`.
The committed inventory below is the durable checkpoint; local `backlog.json` and
`build-backlog.mjs` under `temp/label-backlog-refresh/` retain pair-level detail and
aggregation checks. They are verification artifacts, not runtime dependencies.

### Consolidated declaration backlog (2026-10-28)

The inventory and roadmap below preserve the execution baseline at `d0beb699`. See the
[progress ledger](label-dependency-progress.md) for subsequent closures, new requirements,
split ownership and current counts.

The fresh post-C2b audit enumerates **1,232 admitted selections**, including **817 eligible selections**.
**538 selections across 79 generators and 169 generator/view pairs** still have non-range omissions.
They contain **1,307 distinct selection/facet gaps** and **1,325 raw rule/facet findings**; the extra
18 findings are repeated base checks. No conflicts, invalid contexts, incomplete enumerations or
row/label-contract errors are present. These are missing annotation groups, not 1,307 independent
code edits or proof that a particular label can be added.

At this historical baseline, the stored snapshot has **4,146 raw / 4,012 distinct sample/facet findings across 1,332 samples**.
That is a separate snapshot of the same repair effort, not an additional source backlog to add to
1,307. The implemented conditional-notation checkpoint above gives its current policy counts.
Source declarations and stored rows are reconciled at the final regeneration checkpoints.

| Workstream | Generators | Pairs | Selections with gaps | Distinct gaps | Raw findings |
|---|---:|---:|---:|---:|---:|
| D — Algebra and numerical expressions | 3 | 9 | 25 | 100 | 100 |
| M — Measurement conversion, time and units | 7 | 12 | 51 | 176 | 183 |
| A — Arithmetic and counting | 36 | 75 | 290 | 419 | 419 |
| F — Fractions, decimals, rationals and ratios | 33 | 73 | 172 | 612 | 623 |
| **Total** | **79** | **169** | **538** | **1,307** | **1,325** |

| Missing facet | Distinct selection/facet gaps | Raw findings |
|---|---:|---:|
| numberKind | 75 | 75 |
| numeralSystem | 250 | 250 |
| base | 234 | 252 |
| sign | 148 | 148 |
| zero | 366 | 366 |
| operandCount | 13 | 13 |
| operandDigits | 186 | 186 |
| fractionMagnitude | 35 | 35 |

### Remaining batch roadmap

**Baseline: 26 source-repair batches, followed by two dataset acceptance batches = 28 planned batches.**
A source batch is one coherent review, repair and acceptance scope; it can contain several commits.
It is not one label, one generator, one image, or a guarantee that declarations alone are sufficient.
The 26 scopes below assign every current missing selection/facet to exactly one owner. Batches
cover all current findings, but a completed batch must also resolve any new obligations it activates
or explicitly create a follow-up batch before the source-readiness gate can pass.

**Working planning allowance: 28–38 total batches.** The additional ten are a contingency of up to
one split each for RB-A1, RB-A2, RB-A6, RB-A9, RB-F2, RB-F3, RB-F4, RB-F9, RB-M1 and RB-D1.
Their width, zero, shared-consumer or visible/domain distinctions may separate a model decision
from declaration work. This is an allowance based on the identified risks, not a statistical estimate
or a hard upper bound. Clock, parity or another source review can reveal further work; a shared
declaration can also close gaps in several scopes and reduce the eventual number of batches.

| Workstream | Planned source batches | Current distinct gaps |
|---|---:|---:|
| Arithmetic and counting | 10 | 419 |
| Fractions, decimals, rationals and ratios | 10 | 612 |
| Measurement conversion, time and units | 4 | 176 |
| Algebra and numerical expressions | 2 | 100 |
| **Source total** | **26** | **1,307** |
| Canonical dataset refresh and VQA/strict acceptance | **2** | Reconciles stored annotations |
| **Baseline total** | **28** | |

All source batches start with evidence/ownership review. The counts below are assigned backlog,
not promised closure counts. Known decisions are part of their owning batch, not separately
double-counted: algebra A1/A2 belongs to RB-D1, parity P1 to RB-A7, and legacy conversion to RB-M1.
Other batches can still require a decision if an invariant or existing choice cannot express the fact.

| Batch | Review and repair scope | Distinct gaps | Main uncertainty to resolve |
|---|---|---:|---|
| RB-A1 | Binary arithmetic operand widths | 118 | 118 selections span eleven projections. Width variation may need separately agreed pre-draw choices and multiple operation checkpoints; do not infer widths from sampled payloads. |
| RB-A2 | Binary arithmetic zero participation | 28 | Whole-task zero occurrence depends on projection and optional zero support. Review guarantees before adding absence or introducing explicit cases. |
| RB-A3 | Elementary numeral/base and number-view declarations | 64 | Most findings concern notation/base; writing also has zero omissions. Review each view owner, mode and plain-language/numeral projection; do not assume every representation is Arabic/Base10. |
| RB-A4 | Three- and four-operand arithmetic | 24 | Coordinate width and zero guarantees across forward and inversion projections. Variable profiles may split the implementation into operation checkpoints. |
| RB-A5 | Arithmetic strategies and property relations | 38 | Mainly operand widths; property relations also need zero classification across nested/transformed expressions. Shared helpers may help, but separate producers still require proof. |
| RB-A6 | Patterns, estimation and equation-zero contexts | 36 | Mostly zero, with paired-pattern number-kind/base/sign gaps. Review visible sequence values, permitted values and nested relations; further pre-draw cases may be necessary. |
| RB-A7 | Parity grouping and zero classification | 2 | Agree pre-draw even, singleton-odd and larger-odd grouping cases. Preserve all counts/targets; no inherited zero absence or post-draw completion. Producer boundary may need a dedicated model. |
| RB-A8 | Counting offsets, equal groups and arrays | 16 | Operand counts and number kinds need support from the entire requested operation/model. Adding integer kinds can activate new digit obligations; include those in this batch review. |
| RB-A9 | Place-value, rounding and powers-of-ten contexts | 71 | Notation plus sign/zero/width vary across place-value and rounding projections. Review representation of zero, regrouping and displayed intermediate values; split if these need different models. |
| RB-A10 | Written algorithms and division models | 22 | Mainly operand count and zero, plus integer addition/subtraction widths. Review long-form algorithm steps and remainders without imposing digits on decimal-only contexts. |
| RB-D1 | Symbolic and substituted algebra expressions | 56 | Base10 is a documented candidate for 14 gaps; the remaining 42 need per-projection kind/sign/zero reasoning. No blanket generator invariant. |
| RB-D2 | Numerical expressions and powers | 44 | Same four missing facets across six views make one coherent expression review, but current gaps do not prove invariant number-kind/sign/zero values. |
| RB-F1 | Decimal notation, comparison and transcription | 35 | Projection and mode review required: numeral-name tasks and fraction transcription cannot inherit one blanket notation or magnitude claim. |
| RB-F2 | Decimal operations and place-value zero participation | 14 | A zero digit is not necessarily a numerical zero. Zero results, displayed intermediates and equality cases must be checked; varying claims may need an agreed mathematical choice. |
| RB-F3 | Fraction arithmetic and benchmark estimation | 133 | Proper/improper magnitude and zero-result behavior may vary by existing operation/profile; do not infer a magnitude label from the missing group. |
| RB-F4 | Fraction division and quotient projections | 177 | Highest shared-consumer risk: a common view declaration affects both producers and can activate new obligations. Separate checkpoints may be needed for invariant notation and mathematical kind/magnitude/zero choices. |
| RB-F5 | Fraction equivalence and whole/tenths projections | 49 | Whole equivalents and line origins may change observable zero/magnitude participation; inspect all consumers before declaring invariants. |
| RB-F6 | Fraction comparison and number-line placement | 40 | Line origins and comparison benchmarks are part of the visible task; their participation must be distinguished from the sampled fractions alone. |
| RB-F7 | Fraction products and scaling | 40 | Magnitude can differ between input fractions and products; varying truthful values require existing-choice annotation or a separately agreed model distinction. |
| RB-F8 | Rational number-line value representations | 40 | Representation alternatives and visible line zero must be assessed independently; the currently missing fraction magnitude is not automatically proper. |
| RB-F9 | Signed rational contexts, order, magnitude and opposites | 54 | Different requested tasks expose different quantities; sign/zero declarations cannot be inherited from hidden payload values. Split contextual and line/magnitude repairs if their evidence contracts diverge. |
| RB-F10 | Ratios, rates and percentages | 30 | Positive sampled quantities alone do not prove absence of zero in every table, prompt and solution; check all projections before adding the zero declaration. |
| RB-M1 | Legacy conversion profiles and shared consumers | 84 | Known historical counterfactual closes 84 old assessments but opens 17 new ones; this is a joint profile/ownership repair, not a safe blanket label addition. |
| RB-M2 | Clock reading and construction | 46 | Four views expose different clock evidence; number-kind, sign and zero guarantees must hold across each supported projection. |
| RB-M3 | Elapsed time and interval arithmetic | 24 | Positive duration alone does not establish absence of every displayed zero. |
| RB-M4 | Length measurement and unit relations | 22 | Small remaining clusters share measurement/unit context but must retain their distinct declaration owners. |
| **Total** | | **1,307** | |

#### Execution order and exit conditions

1. Begin the lower-dependency declaration reviews with **RB-A3**, then **RB-F1, RB-F6 and RB-F10**.
   Together these own 169 current distinct gaps. They are candidates for early work, not pre-approved
   label values; their zero or representation edge cases still need evidence.
2. Review **RB-D1, RB-A7 and RB-M1** early alongside routine work, using the existing decision notes.
   Preserve every target and existing supported case. Agree any mathematical/schema, sampling or
   other semantic change before implementing it; never classify sampled payloads to fill labels.
3. Process the remaining scopes by shared producers/consumers, re-auditing after each batch. Assign
   newly activated findings to the owning batch and update remaining counts. RB-M1 must also inspect
   `measurement-unit-scale` and currently gap-free conversion derivation consumers; their absence
   from the current 79-generator inventory does not exempt them from impact review.
4. **RB-V1 — Source readiness and canonical refresh:** require zero non-range source omissions,
   conflicts, invalid contexts and incomplete enumerations; run the already-authorized affected
   canonical regeneration with authoritative graph rebuild. Check coverage, images, splits and churn.
5. **RB-V2 — VQA and stored acceptance:** refresh only necessary VQA results, reuse exact passing
   cache entries and pass strict stored annotation, image and coverage checks. Fix any newly exposed
   defects and repeat affected validation. Merely scheduling V1/V2 is not proof that they will pass.

The agreed Area allowlist and range-policy exclusion remain fixed. No adapter, automatic completion,
new target requirement or gate weakening is authorized by this roadmap. Upstream digit-group and
arithmetic-hierarchy corrections remain a parallel follow-up under the documented local safeguards;
they are not counted as extra source-repair batches unless a particular ambiguity blocks a repair.

#### Generator inventory and exact batch boundaries

**P** = affected pairs, **S** = selections with gaps, **G** = distinct selection/facet gaps.
Facet codes: **K** number kind, **N** numeral system, **B** base, **Sg** sign, **Z** zero,
**O** operand count, **Dg** operand digits, **F** fraction magnitude. Range is excluded.

| Generator | Batches | P | S | G | Missing facets |
|---|---|---:|---:|---:|---|
| `algebra-expressions` | RB-D1 | 3 | 14 | 56 | K, B, Sg, Z |
| `arithmetic-equation-judgment` | RB-A6 | 1 | 2 | 2 | Z |
| `arithmetic-estimation` | RB-A6 | 1 | 4 | 4 | Z |
| `arithmetic-known-fact-derivation` | RB-A5 | 2 | 9 | 9 | Dg |
| `arithmetic-numerical-expressions` | RB-D2 | 4 | 6 | 24 | K, B, Sg, Z |
| `arithmetic-operation-table` | RB-A6 | 1 | 2 | 2 | Z |
| `arithmetic-ops-four` | RB-A4 | 4 | 4 | 4 | Dg |
| `arithmetic-ops-pairs` | RB-A1, RB-A2, RB-A3 | 11 | 118 | 168 | N, Z, Dg |
| `arithmetic-ops-triples` | RB-A4 | 6 | 12 | 20 | Z, Dg |
| `arithmetic-paired-patterns` | RB-A6 | 3 | 3 | 12 | K, B, Sg, Z |
| `arithmetic-patterns` | RB-A6 | 5 | 16 | 16 | Z |
| `arithmetic-property-relations` | RB-A5 | 2 | 6 | 12 | Z, Dg |
| `arithmetic-word-problems-rounding` | RB-A3 | 1 | 8 | 8 | N |
| `comparison` | RB-A3 | 2 | 6 | 12 | N, B |
| `counting-basic` | RB-A3, RB-A7 | 2 | 4 | 6 | N, B, Z |
| `counting-classify-sort` | RB-A3 | 1 | 2 | 4 | N, B |
| `counting-hundred-offset` | RB-A8 | 1 | 2 | 2 | O |
| `counting-ten-offset` | RB-A8 | 1 | 4 | 4 | O |
| `decimal-addition-subtraction` | RB-F2 | 1 | 2 | 2 | Z |
| `decimal-comparison` | RB-F1 | 1 | 3 | 12 | N, B, Sg, Z |
| `decimal-division-model` | RB-F2 | 1 | 1 | 1 | Z |
| `decimal-multiplication-model` | RB-F2 | 1 | 1 | 1 | Z |
| `decimal-notation` | RB-F1 | 4 | 4 | 19 | N, B, Sg, Z, F |
| `decimal-place-comparison` | RB-F2 | 1 | 3 | 3 | Z |
| `decimal-place-value-expanded` | RB-F2 | 1 | 1 | 1 | Z |
| `decimal-place-value-scaling` | RB-F2 | 1 | 1 | 3 | N, Sg, Z |
| `decimal-power-ten-scaling` | RB-F2 | 1 | 2 | 2 | Z |
| `decimal-rounding` | RB-F2 | 1 | 1 | 1 | Z |
| `decimal-writing` | RB-F1 | 3 | 3 | 4 | N, Z |
| `equal-groups-collection` | RB-A8 | 1 | 3 | 3 | K |
| `fraction-arithmetic` | RB-F3 | 4 | 24 | 113 | N, B, Sg, Z, F |
| `fraction-benchmark-arithmetic` | RB-F3 | 2 | 4 | 20 | N, B, Sg, Z, F |
| `fraction-comparison` | RB-F6 | 2 | 7 | 28 | N, B, Sg, Z |
| `fraction-division-relations` | RB-F4 | 6 | 18 | 72 | K, N, B, Z |
| `fraction-equivalence` | RB-F5 | 5 | 7 | 28 | N, B, Sg, Z |
| `fraction-number-line` | RB-F6 | 1 | 3 | 12 | N, B, Sg, Z |
| `fraction-products` | RB-F7 | 3 | 4 | 20 | N, B, Sg, Z, F |
| `fraction-quotient-model` | RB-F4 | 6 | 34 | 105 | K, N, B, Sg, Z, F |
| `fraction-scaling` | RB-F7 | 2 | 5 | 20 | N, B, Sg, Z |
| `fraction-tenths-equivalence` | RB-F5 | 2 | 2 | 10 | N, B, Sg, Z, F |
| `fraction-whole-equivalence` | RB-F5 | 3 | 3 | 11 | N, B, Sg, Z |
| `integer-add-subtract-strategies` | RB-A5 | 1 | 8 | 8 | Dg |
| `integer-addition-counting-on` | RB-A5 | 2 | 4 | 4 | Dg |
| `integer-rounding` | RB-A9 | 1 | 7 | 7 | Z |
| `integer-subtraction-counting-back` | RB-A5 | 1 | 2 | 2 | Dg |
| `measurement-conversion` | RB-M1 | 2 | 21 | 84 | K, N, B, Sg, Z |
| `measurement-length` | RB-M4 | 2 | 10 | 10 | Z |
| `measurement-ratio-relations` | RB-M4 | 1 | 1 | 4 | N, B, Sg, Z |
| `multi-digit-division` | RB-A10 | 1 | 3 | 3 | Z |
| `multiplicative-comparison` | RB-A5 | 2 | 3 | 3 | Dg |
| `number-array` | RB-A8 | 3 | 7 | 7 | K |
| `numerical-power-expressions` | RB-D2 | 2 | 5 | 20 | K, B, Sg, Z |
| `percent-quantity-relations` | RB-F10 | 2 | 2 | 6 | N, B, Z |
| `place-value-arithmetic` | RB-A9 | 3 | 21 | 48 | N, Z, Dg |
| `place-value-expanded` | RB-A9 | 1 | 4 | 12 | Sg, Z, Dg |
| `place-value-scaling` | RB-A9 | 1 | 1 | 2 | N, Z |
| `powers-of-ten` | RB-A9 | 1 | 1 | 1 | Z |
| `ratio-table-comparisons` | RB-F10 | 1 | 3 | 9 | N, B, Z |
| `ratio-tables` | RB-F10 | 2 | 2 | 6 | N, B, Z |
| `rational-magnitude-contexts` | RB-F9 | 2 | 3 | 9 | N, B, Z |
| `rational-magnitude-relations` | RB-F9 | 1 | 2 | 6 | N, B, Z |
| `rational-numberline-values` | RB-F8 | 2 | 12 | 40 | N, B, Z, F |
| `rational-opposite-relations` | RB-F9 | 3 | 3 | 6 | N, B |
| `rational-order-contexts` | RB-F9 | 2 | 4 | 16 | N, B, Sg, Z |
| `rational-order-relations` | RB-F9 | 1 | 2 | 8 | N, B, Sg, Z |
| `signed-rational-contexts` | RB-F9 | 3 | 3 | 9 | N, B, Sg, Z |
| `standard-algorithm-add-subtract` | RB-A10 | 1 | 4 | 4 | Dg |
| `standard-algorithm-decimal-add-subtract` | RB-A10 | 1 | 2 | 4 | Z, O |
| `standard-algorithm-decimal-division` | RB-A10 | 1 | 1 | 2 | Z, O |
| `standard-algorithm-decimal-multiplication` | RB-A10 | 1 | 1 | 2 | Z, O |
| `standard-algorithm-division` | RB-A10 | 1 | 3 | 6 | Z, O |
| `standard-algorithm-multiplication` | RB-A10 | 1 | 1 | 1 | Z |
| `time` | RB-M2 | 4 | 11 | 46 | K, N, B, Sg, Z |
| `time-elapsed` | RB-M3 | 1 | 2 | 8 | N, B, Sg, Z |
| `time-interval-arithmetic` | RB-M3 | 1 | 4 | 16 | N, B, Sg, Z |
| `unit-dimension-relations` | RB-M4 | 1 | 2 | 8 | N, B, Sg, Z |
| `unit-rate-relations` | RB-F10 | 2 | 3 | 9 | N, B, Z |
| `whole-number-power-ten-scaling` | RB-A9 | 1 | 1 | 1 | Z |
| `writing` | RB-A3 | 6 | 11 | 14 | N, Z |
| **Total** | **26 source batches** | **169** | **538** | **1,307** | |

Only two generators have split ownership in this inventory:

- `arithmetic-ops-pairs`: RB-A1 owns operand digits (118), RB-A2 owns zero (28), and RB-A3
  owns numeral system (22).
- `counting-basic`: RB-A7 owns the parity view's two zero gaps; RB-A3 owns the conservation
  view's four numeral/base gaps.

All other generators belong wholly to the listed batch. Source-gap ownership is exclusive, but
shared views and helpers may require coordinated implementation across batches. Reuse a shared
fix rather than duplicate it, and credit every affected scope in the next audit.

`measurement-number-line`, `measurement-conversion-problems`, `measurement-word-problems` and
`currency-arithmetic` have no remaining non-range source gaps and are intentionally absent.
Legacy conversion and other measurement/time/unit families remain open. Stored-row findings
for the completed families remain until successful regeneration publishes the new annotations.

The refresh is based on source checkpoint `62ff0736`. The audit SHA-256 is
`d76c73c1e18cfbb96142fb4c066ad75bf5bb9e1f18abb16f957588d13ce16813`. `backlog.json`, `batches.json` and the builder/renderer scripts
under `temp/label-backlog-refresh/` retain the reproducible aggregation and exact partition checks.
The committed tables are the durable work inventory; these scratch artifacts are not runtime
dependencies. Earlier implementation checkpoints below retain their historical verification counts.

## Algebra and parity decision note

Historical pre-repair note. Numerical profiles and the seven integer-literal presence declarations
are now implemented. The current remainder is Q-DOMAIN's 14 sign/zero requirements and
Q-SPLIT-PARITY's two grouping requirements; see the [current questions](#concrete-questions-for-the-user).
The counts and recommendations below preserve the earlier review, not the current backlog.

Status: recommendations for review; no semantic policy, schema or generator change has been
implemented by this note. The current algebra-expression work comprises 14 eligible
assignments and 56 missing assessments. Parity adds two assignments missing zero classification;
these are included in the `counting-basic` inventory row, which also contains another view.

The pinned ontology `0.31.0-pre.58.9231304124e9` describes zero presence as zero being an
involved numerical value, zero absence as no such occurrence, negative presence as at least
one negative number, and negative absence as none of the involved numbers being negative.
`RationalNumbers` describes a numerical domain; `FractionNumbers` additionally describes
numerator/denominator representation. Hidden payload values alone do not establish an
observable claim. These distinctions follow the evidence and ownership review in
[label architecture](../label-architecture.md#canonical-payload-and-observable-projection)
and the ontology-backed eligibility rule in [SPEC-3](../spec-general.md#spec-3--most-specific-does-not-mean-leaf).

### Algebra: establish the numerical context of each projection

| Current projection | Eligible assignments | Observable mathematical context | Repair implication |
|---|---:|---|---|
| `algebra-expression-write` | 1 | Operation prose, a positive integer constant, an explicit rational variable domain and any nonzero restrictions; the solution writes the expression. The sampled binding and calculated result stay hidden. | A hidden negative, zero or fractional binding does not justify its label. Domain statements and restrictions need their own interpretation. |
| `algebra-expression-parts` | 11 | Symbolic alternatives show a symbolic frame; numeric alternatives show the substituted frame. Coefficient tasks expose negative, zero or positive coefficients. | Distinguish each relation/projection; blanket generator-level sign or zero labels are false. |
| `algebra-subexpression-interpretation` | 2 | Either a symbolic or a substituted numeric grouped frame. | Only the numeric alternative exposes the sampled binding; review the two alternatives independently. |

Seven other assignments across evaluation, formula and modelling views already fall outside
the exact Area allowlist through `NumericSubstitution` or `AlgebraicModeling`. They are not
new blockers for this initiative. This is the existing ontology boundary, not an algebra exclusion.

The [generator](../../src/generators/algebra/algebra-expressions/generator.ts) samples signed
rational bindings and, in its coefficient relation, coefficients from `[-3, -1, 0, 1, 2, 5]`.
The [structural model](../../src/generators/algebra/algebra-expression-helpers.ts) chooses
symbolic versus substituted expressions. The actual [task projections](../../src/visuals/views/operations/algebra-expression-view.tsx)
and [domain formatting](../../src/visuals/views/operations/algebra-expression-format.tsx)
determine which evidence is exposed. Existing [renderer tests](../../src/visuals/views/operations/algebra-expression-view.test.tsx)
cover hidden bindings and negative/zero/implicit-unit coefficients.

**Straightforward candidate:** add view-owned `Base10` to the three eligible leaves after
their normal ownership/matching review. Their digit formatting is already decimal. On the
current assignments this closes 14 of the 56 assessments, leaving 42. This note does not
implement that change or assume that new matches have already been reviewed.

**Decision A1 — Does a permitted value count as an involved value?** A statement such as
"x is a rational number" supplies domain evidence, but the zero/sign definitions do not
explicitly say that every permitted value thereby occurs in the exercise. For example,
writing `3 + x` and writing `3 / x` can both state a rational domain, while the second
also requires `x` to be nonzero. The generator's single `plain` choice can produce either
operation. A blanket zero claim cannot be justified just by reading the domain's name.

Recommendation: use explicit domains as evidence for number-kind review, keep hidden
bindings out of symbolic-view annotation reasoning, and settle the occurrence-versus-domain
interpretation with these examples before adding sign/zero claims. If existing ontology
definitions do not resolve it, prepare a precise ontology clarification for user review.
No ontology issue or ontology change is authorized by this documentation checkpoint.
Do not infer `FractionNumbers` from the mere existence of a rational binding.

**Decision A2 — Represent genuinely varying visible facts before drawing.** Numeric frames
and coefficient tasks expose sign/zero distinctions that vary inside existing assignments.
Once A1 is settled, propose ordinary mathematical schema alternatives that guarantee the
selected distinctions, with correlated choices where needed. This would be model work
beyond invariant additions: document effects on distributions, payloads, existing matches
and question/solution evidence before implementation. Preserve targets and their coverage;
do not add sampled-payload classification to the validator or generation pipeline.

### Parity: retain singleton, even and larger-odd cases

The [parity view](../../src/visuals/views/counting/counting-objects-parity/view.tsx) displays
two groups and a remainder in both modes. Its [solution wording](../../src/visuals/views/counting/counting-objects-parity/helpers.ts)
makes the same quantities explicit:

| Count | Group size / remainder | Zero participation |
|---|---|---|
| 2 | 1 / 0 | The remainder is zero, shown as "None". |
| 1 | 0 / 1 | Both groups are empty. |
| 3 | 1 / 1 | The group sizes and remainder are nonzero. |

The existing [positive-count sampler](../../src/generators/counting/counting-quantity.ts)
and [parity choices](../../src/generators/counting/counting-quantity-schema.ts) admit these
cases. Evenness determines a zero remainder, but oddness alone does not distinguish a
singleton from a larger odd collection. Neither zero descriptor is an invariant of the view.

**Decision P1 — Make the grouping distinction an ordinary mathematical choice.** Recommended
direction: design pre-draw cases for even counts, singleton odd counts and larger odd counts,
with the group quantities and remainder guaranteed by the selected mathematical model.
Then the appropriate declaration is known before generation. Preserve every current count
case and both parity target conjunctions.

First assess a surgical extension of the existing model under
[IMPL-G7](../implementation-generator.md#impl-g7--extend-capabilities-within-a-stable-payload-contract).
Its zero declarations must not leak into unrelated counting views that expose only the
positive collection. If the necessary grouping contract cannot be expressed cleanly within
the existing producer/consumer boundary, review a dedicated grouping producer and explicit
parity consumer contract. That alternative requires a match-migration and coverage comparison;
it is not a proposed adapter or automatic completion step.

This model work requires a separate agreed implementation scope. Until then, keep the two
zero omissions visible. Do not restore inherited zero absence, label all odd counts zero-free,
discard the singleton case, change range policy or weaken the gate to close the report.

## Second measurement batch

### M2 — Invariant declarations for Grade 4 measurement word problems

Implemented on 2026-10-27 as one small, partial batch for `measurement-word-problems` and
its sole consumer `measurement-word-problem-grade4`. The production scope is exactly two
`spec.ts` files, plus regression tests and verification notes. The two first-batch families
remain complete for non-range source-selection requirements and are not included again.

| Owner | Addition to `generalLabels` | Source evidence |
|---|---|---|
| [Word-problem generator spec](../../src/generators/measurement/measurement-word-problems/spec.ts) | `NumbersWithoutNegatives`, `NumbersWithoutZero` | All operands, group counts and answers are strictly positive. Subtraction constructs the first value from a positive answer plus the second value. |
| [Grade 4 story view spec](../../src/visuals/views/measurement/measurement-word-problem-grade4/spec.ts) | `ArabicNumerals`, `Base10` | Both modes format values with decimal digit strings, fraction notation or decimal notation. |

The integer, fraction and decimal branches in the
[generator](../../src/generators/measurement/measurement-word-problems/generator.ts)
establish these quantity invariants. The existing
[view helpers](../../src/visuals/views/measurement/measurement-word-problem-grade4/helpers.ts)
validate positive exact values and implement the notation. The named payload
`MeasurementWordProblemGrade4` has one producer and one registered consumer. The change
preserves schemas, resolver behavior, configuration values, mathematical sampling and rendering.

The pre-implementation annotation-only counterfactual over the 60 assignments predicted:

| Measure | Before | After M2 | Reduction |
|---|---:|---:|---:|
| Family raw non-range assessments | 340 | 80 | 260 |
| Family distinct selection/facet gaps | 320 | 80 | 240 |
| Global raw non-range assessments | 1,788 | 1,528 | 260 |
| Global distinct selection/facet gaps | 1,750 | 1,510 | 240 |
| Global selections still containing a gap | 616 | 616 | 0 |

The counterfactual opens no new requirements and creates no conflicts on the retained
assignments. Twenty decimal assignments have a duplicated base obligation, explaining the
raw/distinct difference. **All 60 family assignments still lack operand-digit annotations;
20 fraction assignments additionally lack fraction magnitude.** This is a partial repair,
not a claim that the family or dataset is ready for generation.

These projections did not include a fresh capability rematch and are not stored-row changes.
The implementation checkpoint below confirms them after a complete rematch and replay.
The original counterfactual evidence is in
`temp/measurement-declarations/second-batch-counterfactual.ts` and `.json`.

### M2b — Existing proper-fraction choice

The current fraction branch always produces proper measured fractions, and the view validator
requires numerator < denominator. Additive numerators total at most 7 over 8; multiplication
and division totals reach at most 6 over 8. Implemented on 2026-10-27: the existing fraction
alternative now declares `[FractionNumbers, ProperFractions]` and retains the same `'fraction'`
configuration. The shared `selectExactLabelSetMap` resolver and three explicit fallback bundles
preserve the integer/fraction/decimal choices. Both a broad `FractionNumbers` request and an
explicit `ProperFractions` request select the same fraction bundle; no extra mathematical
configuration or runtime labelling step is introduced. The checkpoint below records resolver,
fallback and replay verification. This closes 20 further assessments and leaves 60 operand-digit
assessments in the family.

Operand digits need a separate review. Integer addition admits operands from 2 through 20,
and integer multiplication combines counts from 2 through 6 with measured values from 2
through 12. One fixed digit-profile label would therefore be false. Fractional/decimal digit
semantics also need review before proposing ordinary configuration distinctions.

### Deferred conversion decision — Cover legacy profiles and shared consumers

**Historical counterfactual.** The later pre-split scope was 21 number-kind omissions;
all 21 are now closed.
The [2026-10-29 split proposal and matching review](#proposed-measurement-generatorview-split-2026-10-29)
supersedes this legacy-profile decision approach and was implemented on 2026-10-29.
The counts below describe earlier declaration states, not the current 364-gap backlog.

Keep `measurement-conversion` outside M2. Its historical `numericProfile` schema had
`[] -> legacy`, `IntegerNumbers -> integer` and `DecimalNumbers -> decimal` choices.
Legacy and explicit-integer profiles both involve whole quantities but produce different
payload/task branches. Simply assigning the same exact choice label to both needs a design
review; a blanket generator kind also overlaps the existing schema ownership.

The pre-split 35 assignments comprised seven legacy executions, seven legacy derivations,
seven legacy tables and 14 explicit integer/decimal executions. After the earlier declaration
repairs, 21 still contained number-kind gaps. The consumer review covered:

- `measurement-conversion` supplying `measure-conversion-execution`,
  `measure-conversion-derivation` and `measure-conversion-table`.
- `measurement-unit-scale` also supplying `measure-conversion-derivation` through the shared
  `MeasurementConversionProblem` union, and supplying `measure-unit-scale-relation`.

Adding numeral/base declarations to all three conversion views and positive/nonzero
declarations to the conversion generator would have the following retained-assignment effect:

| Pair | Historical raw assessments | After those additions |
|---|---:|---:|
| conversion / execution | 63 | 7 number-kind gaps |
| conversion / derivation | 0 | 7 newly triggered number-kind gaps |
| conversion / table | 28 | 7 existing number-kind gaps |
| unit-scale / conversion derivation | 0 | 3 newly triggered kind/sign/zero gaps |
| **Total across 36 assignments** | **91** | **24** |

That proposal would close 84 old assessments but open 17 new ones. Resolve the legacy
number-kind representation and both producers' projection contracts before making conversion
a later batch. This is why M2 is intentionally limited to the word-story pair.

### M2 acceptance and handoff

- Verify all 60 current measurement-kind × number-kind × operation assignments and both
  question/solution modes, including positive-value boundaries and subtraction results.
- Preserve the 1,013 normalized target conjunctions and existing target coverage. Review
  all new matches and re-enumerate the complete catalog after declaration additions.
- Compare existing configurations, prepared PRNG state/continuation, mathematical payloads
  and task/content fingerprints. Test the claims against generator and rendering contracts;
  declarations alone are not proof.
- Pass the relevant type, ownership/spec and regression checks, run required coverage, and
  report the full audit with the remaining 80 family assessments clearly identified.
- Commit M2 independently, followed by any separately accepted M2b or model decisions.
  The broader regeneration remains authorized and waits for the readiness checkpoint above.

### M2 implementation checkpoint (2026-10-27)

Implementation and regression tests are committed in `f300781a`. This is the pre-M2b baseline.
M2 adds the four declarations at the owners listed above. The generator guarantees strictly
positive operands, group counts and results; the view uses Arabic digits and base-10 notation.
A zero digit in a positive decimal such as `$1.20` does not represent a zero-valued quantity.
The implementation leaves targets, schemas, resolvers, mathematical sampling, rendering,
the Area allowlist and range-policy exclusion unchanged. M2b was deferred to the separate
checkpoint below; operand-digit decisions remain open. No adapters or automatic completion
were introduced.

The complete post-change report-only audit confirms:

| Measure | Before M2 | After M2 |
|---|---:|---:|
| Family raw non-range assessments | 340 | 80 |
| Family distinct selection/facet gaps | 320 | 80 |
| Global raw non-range assessments | 1,788 | 1,528 |
| Global distinct selection/facet gaps | 1,750 | 1,510 |
| Global selections still containing a gap | 616 | 616 |

All 1,222 selections were enumerated, including 807 eligible selections. There are no
conflicts, invalid contexts, incomplete enumerations or row/label-contract errors. The
remaining backlog still spans 81 generators and 171 pairs. The 80 family assessments are
exactly **60 operand-digit and 20 fraction-magnitude findings**; M2 activates no new missing
requirements. These are source-selection results, not changes to stored dataset rows.

Fresh matching preserves all **1,013 normalized target label sets and 1,182 semantic
matches**, with no added or removed matches. All 60 family plans retain the same choices.
Replaying all **140 stored family origins** preserves generator/view configurations,
prepared random state, PRNG continuation, payloads and content/task fingerprints. Each
replay adds exactly the four intended annotations and removes none. Raw non-range findings
on these source replays fall from 794 to 186: 140 operand-digit and 46 fraction-magnitude
findings remain. The actual stored family annotations still contain their original 794
findings. Captured schema serializations and implementation/policy hashes are unchanged.

The focused tests pass **65 cases**, including 720 planned draws across the 60 targets,
both modes, ordinary seeds and sampler boundaries. They check positive exact arithmetic,
numeral presentation, declaration ownership, unchanged target claims and the intentionally
remaining dependency findings. Mode checks use planned draws and presentation helpers;
rendering code is unchanged.

The full coverage run passes **838 files / 6,211 tests**. Aggregate generator coverage is
98.46% statements, 96.96% branches, 100% functions and 99.51% lines. The measurement
word-problem generator has 100% coverage in all four categories, and every checked
generator meets the repository thresholds. This runs the two `test:coverage` stages
(Vitest coverage and the generator coverage checker) with two workers and a 30-second
test timeout; coverage output is retained under `temp/measurement-m2/full-coverage/`.

`npm run check -- --spec=ccss` passes type, ownership/spec, label, documentation, standards
and split-integrity checks. Its final strict annotation gate still reports the known
**4,318 failures across 1,332 stored samples**, so the aggregate check is not green.
The dataset snapshot pointer is unchanged. Regeneration and VQA wait for the agreed
source-readiness checkpoint; this partial batch does not bypass it.

Verification artifacts are under `temp/measurement-m2/`: `baseline.json`, `comparison.json`,
`impact-report.md`, `audit/audit.json`, `check.txt`, `full-coverage.txt` and
`generator-coverage.txt`. Reproduce the selection audit with:

```bash
npm run audit:label-dependencies -- --spec=ccss --output-dir=temp/measurement-m2/audit
```

### M2b implementation checkpoint (2026-10-27)

Implementation and regression tests are committed in `b5f1fb7a`. The production change is
confined to the generator's existing `numberKind` declaration. It adds `ProperFractions`
to the fraction bundle without removing `FractionNumbers`; integer and decimal alternatives
remain unchanged. Every measured fraction and answer is proper. Whole-number group counts
are separate operands, so they are not classified as improper fractions.

The post-change audit enumerates the same 1,222 selections, including 807 eligible selections:

| Measure | After M2 | After M2b |
|---|---:|---:|
| Family raw non-range assessments / distinct selection-facet gaps | 80 | 60 |
| Global raw non-range assessments | 1,528 | 1,508 |
| Global distinct selection/facet gaps | 1,510 | 1,490 |
| Global selections still containing a gap | 616 | 616 |

Exactly 20 fraction-magnitude findings close. The family remainder is **60 operand-digit
findings**. There are no newly missing requirements, conflicts, invalid contexts, incomplete
enumerations or row/label-contract errors. The remaining source backlog still spans 81
generators and 171 pairs.

All **1,013 normalized targets and 1,182 semantic matches** are unchanged, with no added or
removed matches. Twenty fraction selections gain the new label; the other 40 selections
retain their annotations. All 140 stored-origin source replays preserve generator/view
configurations, payloads, prepared random states, PRNG continuation and content/task
fingerprints. Exactly 46 fractional replays gain `ProperFractions`, with no label removals.
Across all 140 replays, non-range findings fall from 186 to 140, all operand-digit findings.
All 60 plan hashes change with the declaration contract, and 20 fraction alternative IDs
change. Diagnostic selection receipts are refreshed accordingly, while the original sample
keys, seeds and attempts remain unchanged. No stored receipts or dataset rows are rewritten.

Comparison also covers 256 ordinary schema resolutions across omitted, integer, fraction
and decimal requests, plus 64 generated draws with number kind unspecified. Configuration
values, fallback sampling, random-state progression and
payloads remain unchanged. There are still exactly three number-kind alternatives. Partial
fraction requests and explicit proper-fraction requests resolve to the same bundle; competing
kind requests remain rejected. Other generator fields, the view schema, implementation and
policy hashes, targets, Area allowlist and range-policy exclusion are unchanged.

The focused regression run passes **73 tests**. It covers all 60 existing targets through
720 planned draws, both modes and sampler boundaries, plus choice ownership, partial and
explicit requests, conflicting requests and seeded fallback equivalence. Properness is
checked on measured fractions and answers, with group counts checked separately.

The full coverage run passes **838 files / 6,219 tests**. Aggregate generator coverage remains
98.46% statements, 96.96% branches, 100% functions and 99.51% lines. The measurement
word-problem generator has 100% in all four categories, and every checked generator meets
the repository thresholds. Both `test:coverage` stages ran with two workers and a 30-second
test timeout, retaining coverage under `temp/measurement-m2b/full-coverage/`.

`npm run check -- --spec=ccss` passes type, ownership/spec, label, documentation, standards
and split-integrity checks. The final strict annotation gate still fails on the known stored
findings, so the aggregate check is not green. Documentation references pass with external
link-fetch warnings.

The immutable dataset snapshot remains unchanged and retains **4,318 strict findings**,
including 794 in the stored word-problem family. M2b is a source declaration repair, not a
stored dataset refresh. Regeneration and VQA remain deferred until the agreed readiness
checkpoint; the 60 remaining family requirements are not bypassed.

Local evidence is under `temp/measurement-m2b/`: `baseline.json`, `comparison.json`,
`impact-report.md`, `audit/audit.json`, `check.txt`, `full-coverage.txt` and
`generator-coverage.txt`. Reproduce the selection audit with:

```bash
npm run audit:label-dependencies -- --spec=ccss --output-dir=temp/measurement-m2b/audit
```

## M3 operand-digit declarations (2026-10-27)

The reviewed follow-up covers 30 of the 60 operand-digit findings without changing the
mathematical sampling domains. Division always has a one-digit whole-number divisor.
Integer multiplication always has a one-digit smallest operand; fraction and decimal
multiplication always have a one-digit largest operand, the whole-number group count.
These are statements about the specified operand role, not a complete digit profile for
both operands. The existing graph checks family presence and remains unchanged.

### Checkpoint 1 — Division declarations

Committed as `c1cb43d8` (`fix: declare single-digit divisors for measurement stories`).

The existing division choice now declares `[Division, SingleDigitDivisor]`. A local
`operation-labels.ts` helper validates the authored bundle with the shared exact set-map,
then delegates to the existing operation resolver once. This preserves mathematical entropy
for every valid planned binding without changing the shared resolver or its metadata.
Incomplete or conflicting bindings consume no entropy. No payload is inspected and no
annotation is inferred after generation.

Verification preserves all **1,013 targets and 1,182 semantic matches**, with no additions
or removals. Exactly 15 family selections gain the divisor label. All **140 stored-origin
source replays** preserve configurations, payloads, prepared random states, PRNG continuation
and content/task fingerprints; exactly 34 division replays gain the label and none lose labels.
Source findings fall **60 → 45** per selection and **140 → 106** per replay. The fresh full
audit reports **1,493 raw / 1,475 distinct non-range source gaps across 601 selections**,
with no conflicts, invalid contexts, incomplete enumeration or row/contract errors.

All 2,560 actual planned fallback probes across 40 partial-request shapes preserve selected
configurations, data and randomness, and all admitted configuration sets remain unchanged.
The separate legacy `extractConfig` / `generateWithLabels` helper probes fallback resolvers:
1,280 formerly unsupported-operation cases now resolve; 960 specified addition/subtraction/
multiplication probes consume different mathematical entropy, changing 760 payloads. Division
probes remain identical. This is a legacy helper behavior change, not the production planned
path or stored-origin replay result. The shared helper is not modified.

Focused verification passes **95 tests across four files**, including the 60-target,
720-draw integration suite. Scoped coverage is **100%** for both the generator and the new
operation-label helper in statements, branches, functions and lines. Type and ownership/spec
checks pass. Full repository coverage is run after the multiplication checkpoint, which
retains these division regressions.

Targets, the Area allowlist, range-policy exclusion, mathematical generator and renderer
remain unchanged. The dataset snapshot and its 4,318 known stored strict findings remain
unchanged; regeneration awaits the agreed readiness checkpoint. Local evidence is under
`temp/measurement-m3/before/`, `division/`, `division-audit/` and `division-coverage/`.

### Checkpoint 2 — Multiplication declarations

The multiplication choice now has two authored bundles:

- `[Multiplication, SingleDigitSmallestOperand]` for the five integer selections.
- `[Multiplication, SingleDigitLargestOperand]` for the ten fraction/decimal selections.

The normal generator compatibility rule `measurement-multiplication-operand-digits`
correlates these bundles with the existing number-kind choice. Both bundles resolve to the
same multiplication configuration and preserve the existing resolver's entropy consumption.
No payload inspection, adapters or automatic annotation completion are involved.

All **1,013 targets, 1,182 semantic matches and 60 family configurations** remain unchanged.
This checkpoint adds labels to **15 selections and 38 stored-origin source replays**; across
both checkpoints, **30 selections and 72 replays** gain a label, with no removals. All 140
replays preserve configurations, payloads, prepared random states, PRNG continuation and
content/task fingerprints. Plan hashes change with the declaration contract; original
sample keys, seeds and attempts remain unchanged. No stored receipts or rows are rewritten.

| Source assessment | Before M3 | After division | After multiplication |
|---|---:|---:|---:|
| Family selections missing operand digits | 60 | 45 | 30 |
| Family source replays missing operand digits | 140 | 106 | 68 |
| Global raw non-range source gaps | 1,508 | 1,493 | 1,478 |
| Global distinct selection/facet gaps | 1,490 | 1,475 | 1,460 |
| Global selections still containing a gap | 616 | 601 | 586 |

The audit reports no conflicts, invalid contexts, incomplete enumeration or row/contract
errors. The remaining **30 family findings** are the ten integer and twenty fraction/decimal
addition/subtraction selections. These remain open: integer digit profiles vary, and the
fraction/decimal counting convention still needs a separate decision.

Partial-request verification compares 40 admitted configuration sets and 2,560 planned
draws. The configuration sets and their uniform probabilities are unchanged; every planned
selection and draw has the truthful role label. When both operation and number kind are
omitted, the planner samples twelve joint assignments instead of independent choices.
Consequently **231 of 320** such probes choose a different operation for the same seed;
the other **2,240** planned probes remain unchanged. Number kind, measurement kind and
mathematical PRNG states remain unchanged in every probe. Existing targets specify both
fields, so their replays are unaffected.

The legacy `extractConfig` / `generateWithLabels` test primitive does not apply generator
compatibility rules. In a separate 2,560-probe comparison, **545** direct resolutions select
a multiplication role bundle inconsistent with the number kind. This primitive therefore
cannot validate the new joint declaration; production and routed debugging already use
matched planned generation. The shared primitive is unchanged, and the regression tests
use the planner for role-label truth and reject unsupported explicit claims there.

Focused verification passes **115 tests across three files**, including 720 draws across
all 60 existing targets, both modes and sampler boundaries. It also covers partial requests,
explicit role claims, contradictory requests, complete semantic configuration sets and
resolver entropy.

The full coverage run passes **839 files / 6,261 tests**. Coverage includes every generator
and the new operation-label helper: aggregate coverage is 98.46% statements, 96.96% branches,
100% functions and 99.51% lines. This family's generator and operation-label helper each
have **100%** in all four categories. Every checked generator meets the repository coverage
thresholds. Both `test:coverage` stages ran with two workers and a 30-second test timeout,
retaining the coverage report under `temp/measurement-m3/full-coverage/`.

`npm run check -- --spec=ccss` passes type, ownership/spec, label, documentation, standards
and split-integrity checks. The final annotation gate still fails on the 4,318 known stored
findings, so the aggregate check is not green. Documentation references pass with external
link-fetch warnings.

Targets, the Area allowlist, range-policy exclusion, mathematical generator and renderer
remain unchanged. The immutable dataset snapshot retains **4,318 strict findings**, including
794 in this family; regeneration and VQA remain deferred until the agreed readiness
checkpoint. The source repair does not bypass the remaining requirements.

Local evidence is in `temp/measurement-m3/impact-report.md`, `multiplication/`,
`multiplication-audit/`, `full-coverage/`, `check.txt` and `generator-coverage.txt`. Reproduce
the report-only audit with:

```bash
npm run audit:label-dependencies -- --spec=ccss --output-dir=temp/measurement-m3/multiplication-audit
```

## Integer-only operand-digit gate (2026-10-28)

This checkpoint changes annotation-policy applicability and keeps the M3 declarations,
generator sampling, renderer, targets and stored dataset intact. The former combined
operand rule is split: `LD-OPERANDS-01` still assesses operand count; `LD-OPERANDS-02`
assesses width only in the positive integer arithmetic context documented above.

The twenty measurement fraction/decimal addition/subtraction findings are outside the
digit obligation. The ten integer addition/subtraction findings remain unresolved. Their
existing samplers cross one- and two-digit boundaries, so no new invariant width label is
declared and no generic role-group annotation is substituted for the missing classification.
The prior division and multiplication labels remain truthful authored declarations,
including whole-number group counts in fractional and decimal stories.

No graph condition reads payloads or producer identities. Evaluation and policy hashing
cover the authored conjunction, Area selector and complete number-kind qualifier. The
global Area allowlist, range-presence behavior, strict conflict handling and distinction
between advisory selections and enforced finalized annotations remain unchanged.

### Audit and preservation

Before/after comparison preserves all **1,013 target label sets, 1,182 semantic matches and
4,030 audited subjects**. Every subject's annotations, provenance and global Area context
are unchanged. The protected source inputs and immutable dataset snapshot are unchanged.
Only operand-digit applicability changes: **257 assessments** no longer apply, comprising
225 formerly missing and 32 formerly satisfied assessments. No assessment of another facet
changes, and no new assessment, conflict, invalid context, row/contract error or incomplete
enumeration appears.

Of the removed missing assessments, 27 source and 110 stored contexts declare noninteger
number kinds. The other 26 source and 62 stored contexts lack a number-kind annotation;
all 88 still report that missing number kind and do not become complete. No missing-digit
assessment disappears solely because of the additional Area qualification.
The noninteger reductions beyond measurement affect decimal place comparison, decimal
addition/subtraction, decimal division models and decimal multiplication models. Missing-kind
contexts belong to currency arithmetic, number arrays and equal-groups collections.

| Non-range finding count | Before integer gate | After integer gate |
|---|---:|---:|
| Measurement source selections missing operand digits | 30 | 10 |
| Global raw source gaps | 1,478 | 1,425 |
| Global distinct source selection/facet gaps | 1,460 | 1,407 |
| Global source selections containing a gap | 586 | 566 |
| Stored raw gaps | 4,318 | 4,146 |
| Stored distinct sample/facet gaps | 4,184 | 4,012 |
| Stored samples containing a gap | 1,332 | 1,332 |
| Stored measurement operand-digit gaps | 140 | 46 |

These reductions reflect a narrower obligation, not repaired or regenerated annotations.
The stored measurement family still has 700 raw non-range findings across all 140 rows,
including its stored notation, sign and zero omissions. Regeneration and VQA remain
deferred; the strict gate continues to reject the remaining stored findings.

Local audit and preservation evidence is under `temp/measurement-integer-gate/`, including
`comparison-summary.json`. Earlier checkpoint counts above describe their historical policy
and are retained as such.

Focused validation passes **261 tests across six files**, covering the evaluator, strict
gate, audit and measurement integration. The log is
`temp/integer-operand-digit-gate/focused-tests.txt`.

The full coverage run passes **839 files / 6,303 tests**. The changed evaluator has **100%**
coverage in all four categories: 226 statements, 209 branches, 59 functions and 162 lines.
Aggregate generator-plus-evaluator coverage is 98.53% statements, 97.14% branches, 100%
functions and 99.53% lines, and every checked generator meets its coverage thresholds.
Both `test:coverage` stages ran with two workers and a 30-second test timeout. Evidence is
in `temp/measurement-integer-gate/full-coverage.txt`, `full-coverage/coverage-summary.json`
and `generator-coverage.txt` under that same directory.

`npm run check -- --spec=ccss` passes type, ownership/spec, label, documentation, standards
and split-integrity checks. Its final strict annotation stage still fails on the **4,146**
remaining stored findings, so the aggregate check remains non-green. Separate final type
and documentation checks also pass. The repository-check log is
`temp/measurement-integer-gate/check.txt`.

### Required ontology corrections

The operand-digit grouping correction was released and adopted in
[ontology v0.34.0](../history/ontology-v034-adoption.md), replacing the local explicit width list
with its structural family selector. The text below records the original checkpoint. Its
separate arithmetic-Area placement discussion remains a distinct review topic.

The pinned ontology currently treats these organizational role groups as eligible labels:
`SmallestOperandDigitCount`, `LargestOperandDigitCount`, `DividendDigitCount` and
`DivisorDigitCount`. Each organizes possible width values but supplies no width value itself.
Their existing `partOf OperandDigitCount` links are already appropriate; the incoming
membership edges need correction.

For each role, change the direct `SingleDigit*` and `MultipleDigit*` links to its
`*DigitCount` group from `specializes` to `partOf`. For example:

```turtle
:SingleDigitLargestOperand edu:partOf :LargestOperandDigitCount.
:MultipleDigitLargestOperand edu:partOf :LargestOperandDigitCount.
:TwoDigitLargestOperand edu:specializes :MultipleDigitLargestOperand.
```

The first two edges make the grouping organizational and therefore ineligible under
[SPEC-3](../spec-general.md#spec-3--most-specific-does-not-mean-leaf). The third is a genuine
refinement and must remain `specializes`; apply the same distinction to the other roles
and their more-specific widths. Review the definitions to state integer-operand width
explicitly rather than imply an undefined fractional/decimal notation-counting convention.
Regression checks in the ontology should establish that the four groups are ineligible,
the concrete width descriptors remain eligible, structural family membership remains
available, and actual width refinements retain capability substitution.

The Area structure also needs review before any future Area-only integer qualification.
Generic operation Areas must remain usable across number kinds. The standard-algorithm
Areas used by decimal addition/subtraction currently descend from `IntegerArithmetic`;
that placement must not be treated as proof of integer-only operands. Review their shared
arithmetic placement or integer/decimal distinctions without adding organizational Areas
to dataset annotations. The implemented number-kind qualification makes the present gate
independent of that unresolved modeling issue.

This repository does not edit the sibling ontology or mutate the installed package in this
checkpoint. Until a corrected version is published and adopted, the explicit eight-root
operand-digit selector keeps the organizational groups from satisfying this facet. Global
label eligibility still follows the exact installed ontology. Adoption of the corrected
package should run the normal eligibility, matching and dependency audits, without rewriting
targets or inferring replacement labels.

## M4 integer additive width choices (2026-10-28)

The user approved splitting integer addition and subtraction into one- and two-digit
largest-operand choices, including the resulting sampling change. Each operation is a
separate implementation and commit checkpoint. All five measurement contexts keep their
existing targets. Fraction and decimal addition/subtraction remain outside the integer-only
digit requirement; organizational role groups are not added as labels.

### Local declarations and sampling

The `operation` field retains the four operation values and its existing single resolver
entropy draw. A separate `operandDigits` field owns every configurable width label in this
generator. It carries the existing multiplication and division declarations unchanged in
meaning, plus `SingleDigitLargestOperand` and `TwoDigitLargestOperand` for integer addition
and, at the second checkpoint, integer subtraction. Compatibility admits only the correct
operation/number-kind/width combinations. Empty width bindings resolve to `false`; they
are available only where no width is declared.

This field separation is necessary because an exact plain addition request otherwise
selects the plain operation alternative before considering width-specific alternatives.
Different width configurations are not declared equivalent. The width resolver deliberately
has no default empty choice, so compatibility can inspect all declared alternatives.
The shared planner, resolvers and annotation evaluator are unchanged.

The generator samples uniformly from the finite set permitted by the selected width.
This preserves the complete previous mathematical support:

| Operation | Existing support retained | One-digit largest | Two-digit largest |
|---|---|---:|---:|
| Integer addition | Each operand independently 2–20 | 64 pairs | 297 pairs |
| Integer subtraction | Subtrahend 2–10, positive answer 1–15, minuend their sum | 28 pairs | 107 pairs |

Widths classify the operands, not the answer. Thus `9 + 9 = 18` belongs to the one-digit
choice. The two-digit choice may include a one-digit smaller operand. Neither branch
silently narrows the set to equal-width operands.

The existing planner selects the two compatible widths equally for each fixed integer
operation/context target. This changes the one-digit proportion from 64/361 (17.7%) for
addition and 28/135 (20.7%) for subtraction to 50% each. Conditional sampling is uniform
within the chosen width. Broad requests that leave the operation or number kind open may
also redistribute across the larger set of admitted assignments. No weighting feature,
adapter, payload inference or automatic annotation completion is introduced.

The canonical payload and renderer contract remain unchanged. Runtime guards reject
missing integer additive widths and supplied profiles inconsistent with the operation
or number kind. The source declarations select the labels before generation; tests prove
that the generated operands satisfy those declarations.

### Addition checkpoint

The first checkpoint enables both integer addition widths in all five measurement
contexts. Integer subtraction retains its original sampler and five outstanding source
findings until the second checkpoint. Target matching and sample allocations are retained;
new plan receipts are derived from the changed schema rather than replaying stale receipts.

Verification preserves **1,013 targets, 1,182 matches and all 60 family assignments**.
Family source selections increase from 60 to 65, while missing operand-digit assessments
fall from 10 to 5. Global raw non-range source gaps fall from 1,425 to 1,420 (1,407 to
1,402 distinct) across 1,227 source selections. Each integer addition target admits both
widths equally. All 6,860 checked draws satisfy their selected width declarations.

Fresh generation at the 140 stored-origin keys changes exactly the 12 integer addition
payloads and fingerprints. The other 128 retain their content, annotations, semantic
configuration and mathematical/view random states. Their resolved configuration now records
the explicit digit field, and all family plan hashes change because the schema changed.
Targets, shared planner/resolvers, policy, view implementation and the dataset pointer are
unchanged; only the consuming view's direct test fixture needs the new addition profile.

The five focused test files pass **214 tests**. Both changed generator implementation files
have **100% statements, branches, functions and lines covered**. Type checking and the full
generator/view specification audit pass. Evidence is under
`temp/measurement-width-choices/addition/`, `addition-audit/`, `addition-coverage/` and the
corresponding command logs.

The stored dataset remains unchanged at **4,146 non-range strict findings**. Its 140
measurement rows still contain 700 raw findings, including 46 stored operand-digit gaps.
Canonical regeneration and VQA remain at the agreed readiness checkpoint; source repair
does not waive the strict gate or imply that stored annotations were repaired.

### Subtraction checkpoint

The second checkpoint enables the same two largest-operand choices for integer subtraction
in all five measurement contexts. Its finite pair pool retains all 135 former pairs, with
28 in the one-digit choice and 107 in the two-digit choice. The minuend is always the
largest operand because the original sampler requires a positive answer and subtrahend.
Addition's pair pools and the remaining operation/number-kind samplers are unchanged.

All **70 family source selections now have zero non-range dependency findings**, compared
with 60 selections and ten missing operand-digit assessments before M4. Globally there are
1,232 source selections and **1,415 raw / 1,397 distinct non-range gaps**; the remaining
backlog belongs to other families. Targets remain at 1,013, semantic matches at 1,182, and
the family's 60 target assignments/sample allocations remain intact.

Compared with the addition checkpoint, exactly ten integer subtraction draws change and
the other 130 stored-origin draws retain their content and fingerprints. Against the
pre-M4 baseline, 22 additive examples change and the remaining 118 preserve payloads,
labels, semantic configurations and random states. All **7,180 final verification draws**
satisfy their selected width declarations. Each of the ten integer additive target plans
admits both widths equally. Protected target, policy, shared implementation and renderer
hashes, plus the immutable dataset pointer, are unchanged.

The five focused test files pass **230 tests** and TypeScript checking passes. Tests
exhaust every original integer additive pair in all five measurement contexts, verify
partial and explicit requests, reject contradictory width/number-kind claims, and check
both question and solution modes. Local evidence is under
`temp/measurement-width-choices/subtraction/` and `subtraction-audit/`.

Four fresh native `test:target --render` runs cover money and time for both operations.
All eight inspected images cover the two widths in both question and solution modes:
`6 + 6`, `18 + 6 = 24`, `17 + 2`, `2 + 4 = 6`, `7 - 5`, `10 - 9 = 1`, `19 - 9`
and `7 - 5 = 2`. Stories, operand cards, equations and answers remain coherent and
unclipped. Images are local target-test artifacts; these checks do not publish or refresh
the dataset, invoke VQA, or change its cache. Logs are the
`{addition,subtraction}-render-{money,time}.log` files in the same evidence directory.

The full coverage run passes **839 files / 6,345 tests**. The measurement generator and
operand-digit/operation resolver each have **100% statements, branches, functions and
lines covered**. Aggregate generator coverage is 98.47% statements, 96.98% branches,
100% functions and 99.51% lines; every checked generator meets its thresholds. Both
`test:coverage` stages ran with two workers and a 30-second test timeout. The initial
sandboxed run encountered 26 filesystem/Git permission failures; the full rerun with
normal fixture permissions passes without code changes. Evidence is in
`verified-full-coverage.txt`, `verified-full-coverage/` and `generator-coverage.txt` under
`temp/measurement-width-choices/`.

`npm run check -- --spec=ccss` passes types, generator/view specifications, labels,
documentation references, standards and split integrity. Its final annotation gate still
fails on the 4,146 existing stored findings, so the aggregate check remains non-green.
There are no annotation conflicts or incomplete enumerations. The command log is
`temp/measurement-width-choices/check.txt`.

This completes the measurement **word-problem** source-declaration backlog under the agreed scope;
the separate legacy conversion, length, time and unit families remain in the consolidated inventory. The
stored snapshot still has 4,146 non-range findings pending the agreed regeneration
and VQA readiness checkpoint. The global Area allowlist and range-policy
exclusion remain unchanged; no evidence adapter or automatic completion is present.

## C1 currency word-problem declarations (2026-10-28)

C1 adds four existing invariant capabilities to their owning declarations. It does not
change schemas, compatibility, sampling, mathematical payloads or rendering. Targets,
the complete Area allowlist and the range-policy exclusion remain unchanged. Labels are
not inferred from generated data or completed automatically.

| Checkpoint | Owner | Additions | Currency source gaps |
|---|---|---|---:|
| C1a | `currency-arithmetic` generator | `NumbersWithoutNegatives`, `NumbersWithoutZero` | 90 → 54 |
| C1b | `currency-word-problem` view | `ArabicNumerals`, `Base10` | 54 → 18 |

The generator constructs every item from positive denominations and counts. It adjusts
equal operand totals before arithmetic and orders subtraction operands from larger to
smaller, so operands and answers are strictly positive. These are mathematical invariants
owned by the generator under [SPEC-G3](../spec-generator.md#spec-g3--declare-the-area-and-scope-capabilities-the-math-produces).
The renderer's existing formatter uses Arabic base-ten numerals for item values, amounts,
story text and revealed answers. Those representation claims belong to the view under
[SPEC-11](../spec-general.md#spec-11--area-changes-task-nature-scope-changes-task-context).

The payload remains `CurrencyArithmeticProblem`: operation and item counts/denominations
are canonical mathematical data; totals and answer are calculated evidence; item kind is
semantic context. No payload field contains view projection decisions. The sole consuming
view keeps its existing contract, so no renderer adoption is needed.

The remaining 18 number-kind findings are intentionally unresolved. The same existing
configuration can display integer cents, whole dollars or decimal dollars. C1 does not
assert a blanket integer or decimal kind, introduce a new mathematical choice, or infer
one after generation. A future kind declaration must also reassess any newly activated
integer operand-digit obligations.

### C1a — Positive/nonzero quantities

This checkpoint adds only the two generator invariants. Its 18 existing source selections
retain their number-kind, numeral-system and base findings; no new dependency obligation
is introduced. The declaration is tested across all nine currency representations, both
operations, equal totals and both subtraction-order branches.

The baseline under `temp/currency-c1/before/` records all 1,013 target label sets, 1,182
matches, 18 currency assignments, 42 stored-origin draws and 432 further planned draws.
The stored-origin content and task fingerprints match the stored rows before the changes.
Protected inputs include the policy, target files, shared implementation, producer and
renderer implementations, schemas and the immutable dataset pointer. Fresh report-only
audit output is under `temp/currency-c1/before-audit/`.

C1a verification preserves every target, match, currency selection and schema. All 42
stored-origin draws and 432 further question/solution draws retain configurations, random
states, payloads and content/task fingerprints; their annotations gain exactly the two
quantity labels. The eight native rendered images are byte-identical to baseline. Policy,
shared implementation, producer/renderer implementation and snapshot hashes are unchanged.

Currency source gaps fall from **90 to 54**. Global raw non-range source gaps fall from
**1,415 to 1,379**, and distinct gaps from **1,397 to 1,361**, with no conflicts, invalid
contexts, row/contract errors or incomplete enumerations. The 18 remaining assessments
for each of number kind, numeral system and base are still reported.

The focused suite passes **55 tests across four files**; currency generator coverage is
**100% statements, branches, functions and lines**. Type checking and the generator/view
specification audit pass. Evidence is under `temp/currency-c1/generator/`,
`generator-audit/`, `generator-coverage/` and the corresponding logs.

The immutable stored snapshot remains at **4,146 non-range findings**, including 210
currency findings across 42 rows. Current plan references change with declarations, while
stored annotations and their assessments remain intact. Canonical regeneration and VQA
remain deferred to the agreed readiness checkpoint.

### C1b — Numeral and base notation

This checkpoint adds `ArabicNumerals` and `Base10` to the currency view's `generalLabels`.
The existing formatter and renderer remain unchanged: cents, whole dollars and decimal
dollars already use these representations in both question and solution modes. No number
kind is added, and the view does not take ownership of the generator's quantity invariants.

The 18 currency source selections now retain only their number-kind findings. Both
checkpoints are declaration-only and keep every existing mathematical configuration and
all supported sampling behavior intact.

C1b closes the next **36** source assessments, for **72** closed across C1. Global raw
non-range source gaps are now **1,343** and distinct gaps **1,325**. All 1,013 target
label sets, 1,182 matches and 18 currency selections remain unchanged. All 42 stored-origin
draws and 432 further planned draws retain configurations, random states, payloads and
fingerprints; annotations gain only the four intended invariant labels across C1.
No other source assessment changes and no new conflict, context/contract error or
incomplete enumeration appears.

The focused suite passes **65 tests across four files** and type checking passes.
Generator and currency-formatter coverage are **100%** in all four categories. Tests
cover the 99/100/101-cent formatting boundary, forced dollar notation, all representation
choices, both operations and both modes, while preserving the unresolved number-kind
assessments. Evidence is in `temp/currency-c1/notation-tests.txt`, `notation-types.txt`
and `notation-coverage/`.

Native rendering checks cover coins, banknotes and mixed amounts in question and solution
modes, including mixed validation examples. All **eight images are byte-identical** to
the pre-C1 baseline after both commits' source changes and pass visual inspection. These
local target-test artifacts do not update the stored dataset or VQA cache. Their manifests
are `temp/currency-c1/render-{before,generator,view}.json`; impact and fresh audit reports
are under `view/` and `view-audit/` in the same directory.

`npm run check -- --spec=ccss` passes types, generator/view specifications, labels,
documentation references, standards and split integrity. The final strict annotation
stage still reports the **4,146 existing stored findings**, including 210 currency
findings. The aggregate check therefore remains non-green until the stored snapshot is
repaired through the agreed regeneration workflow. The source-only additions do not
weaken that gate. The check log is `temp/currency-c1/check.txt`.

The complete `npm run test:coverage` command passes **840 files / 6,398 tests** and all
generator coverage thresholds. Currency generator coverage is **100%** in every category;
aggregate generator coverage is 98.49% statements, 97.05% branches, 100% functions and
99.51% lines. The run uses two workers and normal permissions for Git/filesystem fixtures.
Evidence is saved in `temp/currency-c1/full-coverage.txt` and
`full-coverage-summary.json`; final documentation references also pass.

## C2 — Currency number kinds, preserving the conversion competency

C2 retains the existing cents/dollars transitions in questions and solutions. In
particular, `$1 - 75¢`, `75¢ + 50¢ = $1.25` and `60¢ + 50¢ = $1.10` remain valid
exercises; uniform-cents rendering is not an accepted repair.

### C2a — Eight supported integer profiles

The existing denomination choice now includes equivalent bundles carrying
`IntegerNumbers` and a supported operand-width descriptor. A generator compatibility
rule correlates those bundles with the existing banknote, coin and operation choices.
Configuration fields and values, the mathematical implementation and the renderer do
not change. No target, Area policy, range policy, adapter or automatic completion is added.

| Existing profile | Selections | Added width, alongside `IntegerNumbers` |
|---|---:|---|
| Banknotes only, either operation | 2 | `SingleDigitLargestOperand` |
| Pennies only, either operation | 2 | `SingleDigitLargestOperand` |
| Nickels only, either operation | 2 | `TwoDigitLargestOperand` |
| Dimes only, subtraction | 1 | `TwoDigitLargestOperand` |
| Quarters only, subtraction | 1 | `TwoDigitSmallestOperand` |

For quarter subtraction, compare operands as monetary quantities and count digits in
the smaller operand's displayed unit. Its complete support has a smaller operand of
25, 50 or 75 cents, including the `$1 - 75¢` case. The largest-operand descriptor would
not hold across that support. Tests enumerate every initial count pair for all eight
integer selections, including equal-count adjustment and subtraction order.

The payload/ownership review is unchanged from C1: counts, denominations and operation
are mathematical data, totals and answer are calculated evidence, and item kind is
semantic context. The view retains its monetary-story learner action and all projection
logic. The added bundles follow [SPEC-G3](../spec-generator.md#spec-g3--declare-the-area-and-scope-capabilities-the-math-produces)
and [SPEC-6](../spec-general.md#spec-6--reuse-shared-resolvers-pass-them-as-references).

Preservation evidence is recorded under `temp/currency-c2/before/` and `integer/`:
all **1,013 targets, 1,182 matches and 18 currency selections** remain. All **42
stored-origin and 432 further planned draws** preserve configuration, random states,
payloads and content/task fingerprints. The annotations gain only the intended integer
and width descriptors. All 20 protected file hashes and the immutable dataset pointer
remain unchanged.

The fresh report-only audit reduces currency source findings **18 to 10**, global raw
non-range findings **1,343 to 1,335**, distinct findings **1,325 to 1,317**, and failing
source selections **556 to 548**. No new operand-digit omission, conflict, invalid context,
contract/row error or incomplete enumeration appears. The stored snapshot remains at
**4,146** global findings, including **210** currency findings; canonical regeneration
and VQA remain deferred to the agreed readiness checkpoint.

The C2a focused suite passes **80 tests across four files**, including 20 integration
tests against the real Grade 2 targets. Currency generator coverage is **100%** in all
four categories. Type checking, the generator/view specification audit and documentation
references pass. Evidence is in `temp/currency-c2/focused-coverage.log`,
`focused-coverage/`, `integer-types.log`, `integer-specs.log` and `docs.log`.

### C2b — Decimal representation and preserved integer qualification

The installed `DecimalNumbers` definition describes base-ten positional representation;
it does not assert a fractional part. Consequently it is true across the currency view,
including whole-number cents and dollars. The earlier proposal to declare it conditionally
on ten profiles overlooked the invariant/declaration boundary in
[SPEC-7](../spec-general.md#spec-7--zero-overlap-between-schema-parameter-labels-and-generallabels).
The view has no existing schema field, and adding an unused field solely to attach the
label would also conflict with SPEC-6. Introducing a formatter parameter would add
complexity and change task fingerprints without resolving that invariant meaning.

The user approved extending C2b to the shared evaluator on 2026-10-28. The view now declares
`DecimalNumbers` invariantly; its schema remains empty and its renderer/helpers are
unchanged. The graph's `familyWithin` trigger supports an optional explicit `ignore` list
of structural roots. Only the integer operand-digit rule uses it, with `DecimalNumbers`.
After excluding that representation branch from the condition, the remaining selected
number-kind family must be nonempty and entirely integer. Ignored labels remain in the
annotations and all other facet assessments. No labels are inferred or completed.

Decimal-only contexts still do not require digit widths; integer-plus-decimal notation
retains the obligation. Fraction, rational, real, irrational and complex co-claims retain
their exclusions. The decimal precision descendants are representation claims too and are
covered by the same explicit branch. The complete Area allowlist, arithmetic qualification,
range-presence policy, conflict rules and all other graph selectors remain unchanged.

The evaluator validates ignored roots, normalizes their order for policy hashing and
includes their ontology semantics in policy identity. Its evaluator version advances from
4 to 5. Annotation/plan/validation identities change; configurations, sampling, payloads,
rendering and content/task fingerprints do not.

C2b verification closes all **18 currency source findings** across C2: eight at the
integer checkpoint and ten at this checkpoint. All 18 selections declare decimal
representation, and exactly eight still activate and satisfy the integer digit rule.
Global raw source omissions fall **1,343 to 1,325**, distinct omissions **1,325 to
1,307**, and failing selections **556 to 538**. No other source family's findings change;
there are no conflicts, invalid contexts, row/contract errors or incomplete enumerations.

All **1,013 target label sets, 1,182 matches and 18 currency selections** remain. The
**42 stored-origin draws and 432 additional planned draws** retain configurations,
random states, payloads and content/task fingerprints. All **12 native rendered images**
are byte-identical. Comparison of the full graph proves that its only change is the
explicit ignored decimal branch on the integer qualification: the Area allowlist, range
facet, all other facets, conflicts and triggers are identical. Evidence is under
`temp/currency-c2/view/` and `view-image-summary.json`.

Stored assessment results remain **4,146 global / 210 currency**; the active dataset
pointer is unchanged. Ignored decimal labels no longer appear as witnesses of the
integer qualifier, but those diagnostic trace differences do not alter stored assessment
statuses. Canonical regeneration and VQA remain deferred to the readiness checkpoint.
The final `npm run check -- --spec=ccss` passes types, generator/view declarations,
labels, documentation, standards and split integrity; its final strict annotation stage
still reports those 4,146 existing stored findings. See `temp/currency-c2/check-final.log`.

Focused validation passes **260 tests across seven files**, including the actual strict
gate: removing a width from an integer-plus-decimal annotation still fails. The evaluator
has **100%** statement, branch, function and line coverage. Evidence is in
`temp/currency-c2/view-tests.log`, `strict-gate-tests.log`, `evaluator-coverage.log` and
`evaluator-coverage/`.

The final **`npm run test:coverage` passes 840 files / 6,436 tests** and every generator
coverage threshold. Currency generator coverage remains 100% in all categories; aggregate
generator coverage is 98.49% statements, 97.05% branches, 100% functions and 99.51% lines.
The complete run uses two workers and normal filesystem permissions for Git/temporary-file
fixtures. Evidence is `temp/currency-c2/c2b-full-coverage.log` and
`full-coverage-summary.json`. Final documentation validation also passes.
