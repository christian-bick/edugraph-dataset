# Label Architecture

Conceptual map for reasoning across competency targets, generator/view capabilities, canonical
payloads, rendered tasks, and dataset identity.

This document explains how the pieces relate. The linked reference files remain normative:
use their stable rule IDs when authoring, reviewing, or reporting a violation.

## The claim pipeline

```text
target label conjunction
        |
        v
type-compatible generator + view pair
        |
        +-- positive capabilities cover every target claim
        +-- requireTargetLabels admits the target
        +-- rejectTargetLabels does not exclude the target
        +-- generator/view predicates admit joint schema-label choices
        |
        v
versioned generation plan -> selected joint assignment + replay receipt
        |
        v
complete generator + view configs -> independent inferred annotations
        |
        v
bound generator config -> canonical mathematical payload
        |
        v
prepared view config + PRNG continuation -> one observable task projection
        |
        v
selected capabilities + validated inferred outputs -> artifact annotations
        |
        v
question / solution artifacts -> VQA of the complete conjunction
```

A target is a request. Generator and view declarations are capabilities. Matching succeeds only
when the compatible pair collectively supplies an equal or more-specific capability for every
target label; labels within a target are conjunctive. Applicability requirements and exclusion
boundaries are evaluated in addition to that positive coverage. See
[SPEC-1](spec-general.md#spec-1--matching-is-one-directional-capability-must-be-equal-or-more-specific),
[SPEC-V3](spec-view.md#spec-v3--rejecttargetlabels-declares-complete-exclusion-boundaries), and
[SPEC-V7](spec-view.md#spec-v7--requiretargetlabels-declares-target-preconditions).

One planner handles target policies and selected-label constraints. It preserves the original
target separately from fallback selections, retains correlations, and never inspects payloads.
Generator rules stay within generator-owned semantics; views query shared labels rather than
generator parameter names. Value resolvers execute only after a valid assignment is selected.
Random generation may vary within that assignment and may choose a different admitted variant
on a retry. It cannot escape the plan or silently alter an explicit target choice.

Before matching, distinguish the ontology's organizational nodes from descriptors eligible for
labeling. The same eligibility requirement applies to target claims, module declarations, and
resolved dataset annotations. A specialization family can be a valid label; a field that groups
constituents cannot. See [SPEC-3](spec-general.md#spec-3--most-specific-does-not-mean-leaf), which
applies the ontology's content-evidence rule to this repository.

## Claims, capabilities, applicability, and boundaries

| Construct | Meaning | Does it satisfy a target claim? | May it change behavior? |
|---|---|---:|---:|
| Target label | A claim the competency requires | n/a | n/a |
| `generalLabels` | An invariant module capability | Yes | No; it is always true |
| Schema label | A supported configurable capability | Yes, after resolution | Yes, within the module's role |
| `inferredLabels` output | An additional claim guaranteed by the complete owning configuration | No | No; preserves resolved values and sampling |
| `requireTargetLabels` | An explicit target precondition for view participation | No | No |
| `rejectTargetLabels` | A stable, complete invalid domain for a view | No | No |
| Selected-label compatibility predicate | A valid relation among candidate capabilities | No | Restricts admitted configurations before resolution |

All label-bearing constructs are dimension-neutral mechanisms. Target labels, `generalLabels`,
schema-supported labels, `requireTargetLabels`, and `rejectTargetLabels` use ordinary ontology labels and
each construct's semantics apply without branching on whether a label is an Area, Scope, or
Ability. The schema labels used for parameterization are no exception: the resolved configuration
value, not a dimension-specific schema API, gives the label its operational meaning.

Dimension ownership still constrains valid declarations. For example, generators cannot declare
or parameterize Abilities, and views cannot reject them. A required capability must still be
provided by the compatible generator/view pair, but either role may be the provider. A view
capability that is also required remains invariant; the requirement does not make it conditional
and must never drive rendering. See
[SPEC-V7](spec-view.md#spec-v7--requiretargetlabels-declares-target-preconditions) and
[SPEC-V8](spec-view.md#spec-v8--requiretargetlabels-does-not-parameterize-the-view).

Positive ownership is non-polymorphic across a compatible pair: the roles do not split equal or
ancestor/descendant capability claims. Invariant claims belong in `generalLabels`; capabilities
that select valid module behavior belong in the owning schema. See
[SPEC-7](spec-general.md#spec-7--zero-overlap-between-schema-parameter-labels-and-generallabels),
[SPEC-8](spec-general.md#spec-8--no-duplicate-parameterization-across-the-generatorview-pair),
and [SPEC-11](spec-general.md#spec-11--area-changes-task-nature-scope-changes-task-context).

## Dimension ownership

| Dimension | Semantic question | Typical owner |
|---|---|---|
| Area | What mathematical task, relation, concept, procedure, or independently learned body of knowledge is involved? | The role that contributes that knowledge; usually the generator, sometimes an independent view task |
| Scope | What context, constraint, representation, range, evidence source, or challenge changes the same task? | The role that determines the distinction |
| Ability | What observable cognitive performance does the final task demand? | View only |

Area versus Scope is a semantic distinction, not a directory or ontology-depth convention. A Scope
changes the context of essentially the same task; an Area changes the nature of the mathematical
task or the independently required knowledge. A view may add an independent Area, but it may not
specialize a generator Area as presentation polymorphism. See
[SPEC-11](spec-general.md#spec-11--area-changes-task-nature-scope-changes-task-context).

Every production target contains at least one Area and one Ability. Scope is zero-or-more, and
multiple labels in any dimension remain a conjunction rather than alternatives. See
[TSPEC-14](target-spec.md#tspec-14--dimension-cardinality-and-conjunction).

Abilities are decided only by the final observable task. Generators therefore declare no Ability
and make no Ability-specific payload choice. When an Ability changes learner action or task
identity, it belongs on a thin leaf view; sibling leaves share parent-level rendering code. A small,
composable Ability parameter can remain only when all configurations preserve one learner action
and one coherent checklist.

For example, consider a target with:

```ts
[Area.Addition, Scope.NumbersSmaller100, Ability.ProcedureInversion]
```

`arithmetic-ops-pairs` resolves `Area.Addition` through its `operation` schema field and
`Scope.NumbersSmaller100` through `range`, then generates a canonical payload such as
`{num1: 23, num2: 18, answer: 41, operation: 'addition'}`. It does not choose an unknown.
`operations-vertical-inversion` invariantly declares `Ability.ProcedureInversion` and projects the
same payload as `23 + □ = 41`. The ordinary execution leaf projects it as `23 + 18 = □`. The Area
and Scope schema labels and the Ability view label use the same matching machinery; their different
owners follow from which behavior each label determines. See
[SPEC-V5](spec-view.md#spec-v5--abilities-are-exclusively-view-owned),
[SPEC-V6](spec-view.md#spec-v6--an-ability-driven-task-identity-is-a-leaf-view), and
[IMPL-V9](implementation-view.md#impl-v9--related-task-identities-share-parent-level-rendering-code).

## Canonical payload and observable projection

The generator creates an Ability-neutral canonical mathematical model. Its payload can contain:

- mathematical objects, quantities, relations, constraints, and calculated results;
- structured semantic context and typed identifiers;
- derivations, equivalent relations, laws, scales, intermediate values, or other evidence needed
  to prove generator-owned claims.

It cannot contain a learner-facing prompt, selected blank or unknown, requested explanation, hint,
answer prose, layout choice, or a decision whose purpose is one Ability projection. A useful
field review classifies each payload field as canonical mathematical data, calculated/structured
evidence, semantic context, or view projection; only the last category must move to the view. See
[IMPL-G8](implementation-generator.md#impl-g8--payloads-are-ability-neutral-mathematical-models).

The view projects that model into one task. It owns wording, unknown placement, requested response,
and presentation. Incidental seeded variation may live in either role: a generator may choose the
exact fraction, operands, or starting value of its canonical instance, while a view may choose
layout or other presentation details. An ontology-neutral view choice that changes task identity
belongs in resolved view configuration; presentation-only randomness remains in the renderer. The
owner follows whether the choice changes mathematical content, task identity, or only presentation.
A view must not compensate for missing mathematics, inspect raw labels, or erase evidence for
another matched claim. See
[IMPL-V8](implementation-view.md#impl-v8--needing-a-new-payload-field-is-a-two-module-change),
[IMPL-V9](implementation-view.md#impl-v9--related-task-identities-share-parent-level-rendering-code),
and [IMPL-V11](implementation-view.md#impl-v11--preserve-the-whole-matched-claim).

The rendered artifact, not a declaration by itself, is the empirical end of the contract. Every
target label must be reasonably identifiable and defensible from observable visual or necessary
textual evidence. The central VQA checklist evaluates the complete conjunction without privileging
one Ability or accepting a label name as a substitute for its witness. See
[TSPEC-13](target-spec.md#tspec-13--labels-require-observable-classification-evidence) and
[CHK-V6](checklist-view.md#chk-v6--keep-one-minimal-observable-contract-per-view).

Generators do not annotate their output with ontology labels. Orchestration derives the sample's
observable label set from the matched pair's invariant capabilities, resolved generator/view
schema capabilities and validated configuration inference. Applicability-only `requireTargetLabels` and `rejectTargetLabels` never become sample
labels; target labels record what the standard requested, not the complete description of what the
pair produced. See [IMPL-G3](implementation-generator.md#impl-g3--ontology-labels-are-resolved-outside-the-generator)
for the generator boundary and [SPEC-6](spec-general.md#spec-6--reuse-shared-resolvers-pass-them-as-references)
for resolved schema capabilities, including fallback choices.

Mandatory annotation coverage is checked by the repo-local graph in
`src/validation/label-dependencies.ts`. Its entity nodes are ontology IRIs. Relation inputs are
conjunctive; separate relations with the same rule ID are alternatives. Each output selector is
an obligation, and an explicit list within a selector accepts any of its members or specializations.
Self-dependencies and cycles are valid because evaluation reads supplied annotations once, without
turning requirements into inferred labels. The separate
`src/validation/label-dependency-activation.ts` declaration owns domain activation, contextual
coverage exemptions and advisory enforcement settings. Explicit conflicts come from the shared
`src/validation/label-lenses.ts` catalog. Diagnostic aliases are kept separately
in `src/validation/label-dependency-selections.ts`; they do not introduce ontology entities.

The [lens catalog](../src/validation/label-lenses.ts) resolves fourteen
disjoint families. They cover number kind and representation, base, range,
sign, zero, operand count, frame complexity, the dividend and divisor
types, and four separate width roles. Fraction and decimal refinements
belong to number kind. Exact counts from two to four specialize
`MultipleOperands`. Use the latter above four and `SingleOperand` for unary
operations on one explicit operand. A bare value has no assessed operation.

The [shared evaluator](../src/lib/label-dependency-coverage.ts) uses the resolved
Areas, annotations and ontology relationships. It checks positive requirements
before assigning the mask. A missing required family fails validation. On a
valid finalized sample inside the Area boundary all fourteen lenses start
active. An absent member of an active family is a negative example, including
an entire empty family. Explicit exemptions can leave an absent family
unobserved. Every supplied family stays active, including outside the boundary.
Generator and view IDs are diagnostic context only.

The [release evaluator](../src/lib/lens-supervision.ts) uses these same decisions
before projection to public metadata. Consumers compare the complete explicit
gold set with the predictions in each active lens, including empty sets.
The complete-when-present contract and its owner-level guarantees are in
[SPEC-13](spec-general.md#spec-13--an-annotated-lens-is-complete-and-precise-coverage-only-requires-its-presence).

Final annotation assembly runs after configuration and inference in both generation paths.
`src/lib/final-annotations.ts` projects the resolved claims through specialization ancestry;
raw selected capabilities and replay receipts retain their task-routing meaning. Target coverage,
dependency checks, stored validation, VQA identities and export use the projected annotation set.
Stored inspection validates the original array before report sorting can conceal a duplicate or
ordering defect. Its Area check accepts specialization coverage. New operational rows preserve
the complete explicit raw Area conjunction in `resolved_areas`, including inferred Areas removed
by projection; public training rows and replay receipts retain their formats. Legacy rows recover
recorded plan Areas plus final Area labels. They cannot recover a removed inferred Area from
that older provenance, but the migration audit found no such case in the accepted baseline.

The shared gate checks final-set canonicality and explicit incompatible claims in every domain.
Only missing-coverage assessments use the Area boundary: at least one resolved Area must be within
Arithmetic or Intuitive Mathematics, and every resolved Area must be within those roots or Formal
Mathematics. `anyAreasWithin` and `allAreasWithin` express these conditions. Shared formal ancestry
does not disqualify an arithmetic/intuitive path. Purely formal and other-domain contexts skip
mandatory coverage; their supplied labels still reach the global checks. Those checks establish
structural consistency, while semantic completeness remains with the owning contracts and tests.

Missing labels in provisional selections remain advisory. Finalized samples
enforce all required families, including range. A failed sample cannot create
implicit negatives. The [activation policy](../src/validation/label-dependency-activation.ts)
distinguishes waivers of required coverage from scoring exemptions. By default
an exemption covers both. Specific positive claims remain the responsibility
of the content owners. Stored selections protect those claims against removal
and allow a justified specialization.

The graph also enters from Areas when an entire lens is absent. Within that outer gate,
`Arithmetic`, `NumberSense`, `WritingNumbers` or `ProportionSense` ancestry directly requires
number kind, range, sign and zero. `ArithmeticOperations` or `ArithmeticEvaluation` ancestry
requires operand count; so does the conjunction of `ArithmeticExpression` and `Operand`.
These are alternatives of the existing numeric and operand rules, not synthetic annotations.
The [history](history/011-arithmetic-and-formal-boundaries.md) explains the separation of arithmetic requirements from formal notation.
The evaluator reads one annotation snapshot; a missing requirement does not cascade into another rule.

`LD-ALGEBRA-POLARITY-01` exempts sign and zero from required coverage when any resolved Area
is within `AlgebraicExpression`, or within `Algebra` without also being within `Arithmetic`.
The condition is evaluated per Area, so an additional Addition label cannot hide an algebraic
modeling or equation-solving context. Shared elementary arithmetic laws retain their coverage;
`ArithmeticExpression` alone does not activate this exemption.

`LD-ALGEBRA-RANGE-01` uses the same condition and additionally exempts Areas within `Variable`.
Variable context alone leaves the other coverage obligations available. Statistical and random
variables are separate ontology branches. Both rules now live in `exemptions` and allow justified
supplied annotations. New algebra/analysis quantity interpretations still need reviewed owner
contracts; relaxing a prohibition does not establish those interpretations. Positive/negative
exponent labels remain separate families. The `areaWithin.ignore` selector affects qualification
only and never filters Area annotations.

An integer requires a number representation, including a representation used
only in the answer. Count the question and its intended solution together even
when the solution is hidden. Views that render pictorial collections may refine
an already selected `VisualNumbers` to `NumberArray` through `formsNumberArray`
when the prepared layout fills a rectangular array. This refinement cannot
create a matching capability or influence the generator.

Require a base for `ArabicNumerals`, `RodNumerals`, `BaseTenBlocks`,
`ScientificExponentNotation`, and Areas within `PlaceValue` or
`DecimalNotation`. The decimal-to-base rule also applies. Supply `Base10`
for ordinary Hindu-Arabic notation including single digits, unless another
base is indicated. The owner checks every representation communicating a
task quantity. Decorative numbers
and identifiers do not count.

An operand count and exclusively integer kinds require both smallest and
largest operand widths. Decimal representation is ignored when testing the
integer kinds. An algebraic expression exempts these extrema. For decimal,
fraction and complex calculations with a count, missing extrema are exempt
from scoring unless an independent requirement applies. Scientific notation,
irrational numbers, complex numbers and exponent laws exempt range.

Each of the six [division Area roots](../src/validation/label-dependencies.ts)
requires both role types. An integer dividend independently requires its own
width, as does an integer divisor. A noninteger role exempts only its own
width. Symbolic division allows undetermined roles. Scientific notation
waives mandatory role types while leaving the lenses active.

[LD-FRAME-01](../src/validation/label-dependencies.ts) requires one concrete
frame when any of these seven groups matches. The learner's task determines
whether one reference suffices or several must be related.

| Evidence | Resolved Area or Scope annotation |
| --- | --- |
| Fraction reference comparison | Area `FractionReferenceComparison` |
| Common numerator or denominator | Area `FractionCommonNumeratorComparison` or `FractionCommonDenominatorComparison` |
| Number line | Scope `Numberline` |
| Cartesian coordinates | Scope `CartesianCoordinateSystem` |
| Spatial position | Area `SpatialPosition` |
| Unit conversion or scale relation | Area `UnitConversion` or `UnitScaleRelation` |
| Percentage rate | Area `PercentageRateApplication` or `PercentageRateDetermination` |

A task can justify a frame without a shared trigger. A partitioned diagram
or an incidental running score alone does not establish a reference.

Configuration inference is a fallback when ordinary matching-capable declarations do not provide
a good expression of an additional claim. Invariants, labels on existing choices, and explicit
supported profiles remain preferable when the claim should be requestable. Inferred outputs cannot
supply a target capability, satisfy a participation requirement or influence selection; their
`produces` inventory is used only for checks and semantic dependency discovery. The alternatives
and authoring contract are in [SPEC-12](spec-general.md#spec-12--inferred-annotations-are-a-fallback-without-matching-capabilities).

Orchestration evaluates independent pure `infer` lambdas from the complete owning configuration
after resolution and before generation, merging their actual outputs into annotations. It preserves
configuration, sampling and random continuation. It does not derive labels from mathematical draws
or images, and it never invokes the dependency graph to fill missing labels. VQA independently
assesses whether the rendered exercise supports the supplied claims. A static audit must distinguish
pending inference from exhaustively established resolved outputs; possible `produces` labels alone
are neither emitted annotations nor proof of source readiness.

For example, `counting-basic` supplies a positive collection but does not declare whole-task
zero absence: its parity projection can expose empty groups or a zero remainder. The simple,
one-to-one, cardinality and conservation projections declare `NumbersWithoutZero` and enforce
positive integer counts at their payload boundary. The separate selection producer retains its
nonzero subset/available-count declaration. Parity declares neither zero descriptor, because
neither holds across all supported counts; its missing zero classification remains a finding.

Dependency rules must respect the ontology selectors' actual coverage. `UnitFractions`
and `NonUnitFractions` do not exhaust fraction values, and the cataloged decimal precisions
do not exhaust `DecimalNumbers`. Their absence alone is therefore not a generic completeness
failure; these refinements are outside this graph.

## Four different identities

| Identity | Defined by | Purpose |
|---|---|---|
| Target identity | Spec module, authored competency prefix, and exact normalized target label conjunction; the target id suffix hashes that label set | Names one requested competency permutation |
| Sample identity | `(target.id, generatorId, viewId, split, mode, instanceIdx)` | Stable replay, seeding, filenames, and cache association |
| Content identity | Object-key-order-independent fingerprint of `problem.data`, with explicit [owning-family equivalence projections](harness/dataset-identity.md#sample-identity--determinism) | Detects the same canonical mathematical payload and prevents train/validation leakage |
| Task identity | The same mathematical identity projection plus object-key-order-independent resolved view config | Distinguishes what the selected view actually asks and governs task deduplication |

These identities answer different questions. Equal target labels do not imply equal generated
content, and equal content does not imply the same task. Question and solution have distinct sample
identities and normally use independent deterministic draws; when the content space cannot supply a
second unique solution draw, generation may render the question content in solution mode. Any view
configuration that changes the semantic task must therefore be deterministic and present in the
resolved config used by the task fingerprint. Operational details live in
[the dataset and identity guide](harness/dataset-identity.md#sample-identity--determinism).

## Review order

When a match or artifact looks wrong, inspect it in this order:

1. Is every target claim eligible for labeling, truthful, most-specific, and observable
   (`SPEC-3`, `TSPEC-6`, `TSPEC-13`, `TSPEC-14`)?
2. Which generator or view capability positively satisfies each claim (`SPEC-1`)?
3. Does the generator payload prove its mathematical claims without selecting learner action
   (`IMPL-G4`, `IMPL-G8`)?
4. Does the view make its Ability true while preserving all payload evidence (`SPEC-V5`,
   `IMPL-V11`)?
5. Are `requireTargetLabels` and `rejectTargetLabels` genuine applicability contracts rather than matching
   repairs (`SPEC-V3`, `SPEC-V7`, `SPEC-V8`)?
6. Only after those contracts are sound, consider changing declarations, targets, ontology, or the
   checklist.

Use `npm run audit:label-architecture -- --spec=<module> --strict` for deterministic provenance,
ownership, overlap, implementation-isolation, and target-dimension checks. Matching and static
validation are logical proof; canonical generation plus VQA is the empirical proof of the final
artifact.

## Audit

- [ ] Target, module, and resolved dataset labels pass the eligibility review in SPEC-3;
  organizational relationships are not additional annotations or matching guards.
- [ ] Every label-bearing construct, including schema parameterization, is interpreted through its
  own semantics without a dimension-specific Area, Scope, or Ability channel.
- [ ] Every target label is traced to the positive generator or view capability that satisfies it;
  `requireTargetLabels` and `rejectTargetLabels` are treated only as applicability and boundary contracts.
- [ ] Area, Scope, and Ability ownership follows the determining behavior, with every Ability
  contributed by a view and every matched claim preserved in the final artifact.
- [ ] Generator payload fields are canonical mathematics, calculated/structured evidence, or
  semantic context; learner-action projection belongs to the view.
- [ ] Target, sample, content, and task identity are distinguished when reasoning about matching,
  seeding, deduplication, split leakage, or cache churn.
- [ ] The affected normative role references are loaded and findings cite their stable rule IDs.
