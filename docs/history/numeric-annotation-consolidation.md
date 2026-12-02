# Numeric annotation consolidation

**Completed, 2026-12-01.** Shared numeric-scope annotation logic, Area-based coverage,
quantity-contract repairs, canonical dataset acceptance and the recorded `v0.37.0-02`
release recovery are complete. Current work is tracked in the [open-work index](../plan/README.md);
the [classifier handoff](../plan/classifier-lenses.md) is a separate downstream task.

This summarizes `optional-label-lenses.md`, `optional-lens-quantity-contract-review.md`,
`area-lens-entry-review.md` and `activation-domain-review.md`, formerly under `docs/plan/`.
Their detailed checkpoints remain in Git at `81625da4c9df9909a1e213c917597fa833466823`.

## Shared annotation logic

The dependency policy was reconstructed as ontology-entity and relation declarations with
separate activation settings. Exact before/after parity covered 7,761 audit subjects; the
reconstruction passed 10,097 tests and the generator coverage gate.

The completed consolidation then introduced:

- One versioned catalog of twelve disjoint lenses with 101 eligible ontology-0.37.0 members.
- Separate required-coverage and supplied-annotation checks. Algebra prohibitions became
  coverage exemptions; explicit conflicts and final-set checks apply in every domain.
- One [final annotation projection](../../src/lib/final-annotations.ts) after configuration
  and inference, removing duplicates and redundant specialization ancestors while preserving
  raw routing choices, mathematical payloads, random continuation and replay receipts.
- Shared generation, audit, stored-data and export enforcement, plus explicit resolved-Area
  provenance and a pipeline identity that invalidates pre-consolidation annotations.
- A versioned `label-lenses.json` release artifact for downstream supervision.

[SPEC-13](../spec-general.md#spec-13--an-annotated-lens-is-complete-and-precise-coverage-only-requires-its-presence)
is the common authoring contract. Existing canonical range profiles, numeric witnesses and
owner-specific quantity contracts continue to establish mathematical claims; final projection
does not infer facts or invent missing labels.

The annotation migration changed 270 rows: 211 ancestor cleanups and 59 independently justified
measurement additions. All 4,884 images, mathematical tasks and replay choices remained exact.
The subsequent six-image measurement-table heading repair preserved labels and mathematics.

## Area activation

The accepted outer boundary requires at least one resolved Area within Arithmetic or
IntuitiveMathematics, with every Area within those roots or FormalMathematics. Formal companions
are allowed; a formal-only context is outside mandatory coverage. Ontology v0.37.0 restores the
v0.35.0 structure while retaining ArithmeticExpression and WritingNumbers placements. The
Operand/Factor/Term hierarchy proposal was declined; see the
[ontology adoption record](ontology-v037-adoption.md).

The implemented entries are:

| Entry | Coverage trigger | Required families |
| --- | --- | --- |
| N1 | Arithmetic, NumberSense, WritingNumbers or ProportionSense Area | Number kind, range, sign and zero |
| O1 | ArithmeticOperations or ArithmeticEvaluation Area | Operand count |
| O2 | ArithmeticExpression and Operand Areas together | Operand count |

Symbolic operand-width coverage is exempt where numeric widths are inapplicable. Smallest,
largest, dividend and divisor widths remain independent roles. Missing ranges and pre-draw
selection omissions remain advisory; supplied claims still require their owner's guarantees.

## Quantity contracts

The approved repair replaced the limited measurement fallback with complete profiles and explicit
assessed quantities. Coordinates and prisms partition their native domains; rectangles have
separate side-product, lattice-product and tiling-proof producers. Measurement data and arithmetic
use complete profiles, while extrema use complete invariant claims. Weighted partitions preserve
the original conditional sampling laws. Assessed operand groups, rather than incidental values,
establish numerator/denominator relations.

Acceptance found and fixed three concrete defects: permuted beaker observations with identical
rendered tasks crossed splits; inherited denominator claims admitted unsupported routes; and
prism proof instructions failed to request required cube-face reasoning explicitly. Mathematical
identity now canonicalizes the relevant observation multiset, relation requests require assessed
witnesses, and the proof instructions make the required steps observable.

Final quantity generation `2cc4bbf7…` passed all-row replay, annotation/image/split checks, VQA,
exact cache coverage and local exports: 4,884 rows, 1,547 target sets and 2,024 routes. The 4,742
unaffected rows preserved labels, mathematics, seeds, prepared views and image bytes. All 125
new cache records passed with 1,349 defendable label judgments. The full pre-instruction-repair
suite passed 10,468 tests; the final view repair passed 39 focused tests and production checks.

## Zero-bound and generation-order repair

Fraction-product Solutions previously added an unrequested `0 < product < 1` check despite a
nonzero annotation. Removing that supplemental check preserved the requested product, model,
equation and unit-bearing answer. Exactly three Solution images changed; all annotations and
mathematical draws remained unchanged.

The repair also exposed restored matching order affecting duplicate selection. The pipeline now
preserves authored target/pair order and full catalog discovery order across fresh and reused
matching. Generation `d81b96f6…` passed canonical acceptance for all 4,884 rows, exact cache
coverage and the 10,271-test suite before the optional-lens migration.

## Acceptance and release

The first release, `v0.37.0-01`, stopped before publication because CRLF/LF checklist differences
produced 54 stale and missing VQA keys. Commit `90018aee` normalized checklist hashing and prompt
text consistently. All 54 contexts were freshly evaluated; all 4,884 image bytes and complete
operational rows remained unchanged. The recorded recovery published `v0.37.0-02` through the
normal release workflow and matching GitHub Release.

Final generation `0cb6369…` passes strict coverage for 4,884 rows / 4,882 unique cache records,
with no missing, stale or failing records. All 4,828 reused records remain exact. The full suite
passes 10,528 tests in 1,114 files with coverage and all seven repository checks. The split is
3,982 train / 902 validation rows; the asset index covers 1,547 label sets and 4,922 references.

Acceptance retains documented limitations: 17 range advisories (six source selections and eleven
stored rows), 129 of 412 labels without validation samples, three same-split image warning groups,
and 62 rows with 65 uncertain judgments under the unchanged passing policy. These do not reopen
the completed consolidation or establish exhaustive semantic correctness outside reviewed contracts.
