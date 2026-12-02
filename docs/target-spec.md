# Target Spec Rules

Rules for authoring competency target specs — the pedagogical input to the whole pipeline.
Unlike generator/view `spec.ts` files, these describe **standards**, not modules, and are
deliberately broad: they state what a competency demands, not how any module satisfies it.

**Applies to:** `src/spec/<module>/*.ts` (for example, `ccss`)
**Read with:** [spec-general.md](spec-general.md) — targets sit on the broad side of every matching rule there.
**Verify with:** `npm run check:standards-spec -- --spec=<module>`, `npm run check -- --spec=<module>`

---

## Rules

### TSPEC-1 — The export contract

Every file under `src/spec/<module>/` communicates through five fixed export names. Each is
read by a different consumer, by name — there is no scanning or filtering:

| Export                | Type                  | Read by                                   | Meaning                                                                 |
|-----------------------|-----------------------|-------------------------------------------|-------------------------------------------------------------------------|
| `spec`                | `CompetencyTarget[]`  | `loadTargets` → the generation pipeline   | Permutations with **both** a matching generator and a compatible view.  |
| `implementationTodos` | `ImplementationTodo[]`| `loadSpecTodos` → coverage report only    | Expressible in the ontology, but missing generator/view capability. Each references an authored implementation definition. |
| `ontologyTodos`       | `OntologyTodo[]`      | `loadSpecTodos` → coverage report only    | Not expressible: the ontology lacks the `Area`/`Scope`/`Ability`. Each leaf entry references an authored ontology package. |
| `beyondScope`         | `BeyondScopeEntry[]`  | `loadSpecTodos` → coverage report only    | Intentionally not addressable in the dataset's declared medium.        |
| `equivalentTargets`   | `TargetEquivalence[]` | `loadSpecEquivalences` → the validator    | Definitions of the same complete authored competency, even when their parent standards differ ([TSPEC-8](#tspec-8--definitions-must-be-distinct-exact-semantic-identities-must-be-declared)). |

`loadTargets` reads `spec` and nothing else. A todo target or `beyondScope` declaration can
therefore **never** enter the pipeline, regardless of whether it would happen to resemble a
generator/view capability.

### TSPEC-2 — `spec` is the only path in; never alias it

Export competency targets as `export const spec: CompetencyTarget[] = [...]` and nothing
else. Do not export additional aliases of `spec` under other names (e.g. a grade-prefixed
const). A target must be reachable via `spec` and nothing else.

**Why:** dead aliases have caused duplicate-target bugs before.

### TSPEC-3 — One builder per competency, worked from the leaf nodes

Work from the **leaf nodes** of the standard tree (`public/coverage/ccss-tree.json`),
traversing Grade → Domain → Cluster → Standard/SubStandard.

A single leaf standard often bundles several competencies — create **one
`DatasetPermutationBuilder` per competency**, not one per standard. Different competencies
from one leaf may have different dispositions, but do not divide one competency into an active
subset and a TODO remainder merely because current implementation support stops at that boundary.

Study `src/spec/ccss/kindergarten.ts` and `grade-01.ts` for the established structure.

### TSPEC-4 — Build permutations programmatically

- `.addLabels([...])` — the label set shared by all permutations of a competency.
- `.applyLabelVariants([...])` — takes alternative **label groups** for one dimension.
  Labels within one group are conjunctive; the method forms the Cartesian product of the
  current permutations with those groups. Successive calls multiply orthogonal dimensions
  such as number ranges, zero inclusion, shapes and relations.
- `.applyUpperRangeVariants({ through: 20 })` — opt-in shorthand for a reviewed sequence of
  catalog upper bounds (5, 10, 20). Use `{ bands: [5, 20] }` for reviewed exceptions. It replaces
  existing upper labels, retains other dimensions, and deduplicates alternatives before IDs.
- `toTargets('<CCSS-id>-<slug>', builder)` from `src/lib/dataset-permutation-builder.ts` —
  maps the builder to active targets.
- `defineImplementationPackage({...})` — defines one stable implementation package with a description
  and explicit `reuse`/`expand`/`new` generator and view roles.
- `toImplementationTodos('<CCSS-id>-<slug>', builder, implementation, '<explanation>')` —
  maps an unsupported builder to target TODOs referencing that package.
- `defineOntologyPackage({...})` — defines one stable ontology package with a description
  and one entity group per affected `Area`, `Scope`, or `Ability` dimension.
- `toOntologyTodo('<standard-id>', '<title>', ontology, '<description>')` — creates a
  leaf-indexed ontology TODO referencing that shared package.

Build permutations programmatically rather than writing static arrays by hand.

For example:

```typescript
builder
    .addLabels([Shared])
    .applyLabelVariants([[A, B], [C]])
    .applyLabelVariants([[X], [Y]]);
```

produces `current permutations × {A AND B, C} × {X, Y}`: four final permutations.

Use upper-range expansion only after reviewing the relevant bands against the source competency
and verifying canonical-band generation across the matched consumers. It does not prove generator
feasibility or change matching. The helper orders selected bounds by the pinned catalog, rejects
unsupported bounds and widening of an existing ceiling, and never silently drops an infeasible
requested alternative. Informative lower bounds remain constraints: a smaller selected upper bound
fails, and an equal lower/upper endpoint fails pending the singleton policy. A retained lower bound
may therefore require explicit `bands` instead of `through`.

The opt-in shorthand omits the universal `NumbersLargerZero` floor; it preserves sign and zero
involvement labels. It does not add a lower-bound label for a band's maximum witness. For example,
the canonical upper-100 condition requires some relevant magnitude above 20, not every operand
above 20. Existing builders retain their behavior until they explicitly call the helper. See the
[canonical range history](history/010-canonical-numeric-ranges.md#important-decisions) for the rollout's design decisions.

### TSPEC-5 — Target ids are content hashes, not positions

`toTargets` produces ids like `K.CC.B.5-how-many~a3f91c2e`. The suffix after `~` is a
content hash of the permutation's label set (`labelSetHash` in `src/lib/utils.ts`), **not a
position index**.

Consequences:

- Inserting, reordering or removing variants in a builder never touches the ids — or seeds,
  or cached samples — of the other permutations.
- Changing a permutation's labels changes its id and regenerates exactly that permutation.
  This is correct: the competency itself changed.
- Val-split membership is also id-derived, so a changed permutation may switch splits.

### TSPEC-6 — Never stretch labels to force a match

Declare the most specific ontology label that is a *true statement* about what the standard
demands. If a competency cannot be expressed (missing ontology label) or has no
generator/view support, **do not stretch labels or invent label combinations to force a
match**.

Park the gap instead: leave a `// TODO [<CCSS-id>]:` comment describing it, together with a
commented-out reference builder/permutation, and/or collect the parked targets in the
sibling `implementationTodos` / `ontologyTodos` exports, or in `beyondScope` when the
required evidence cannot exist in the dataset's declared medium — kept in the same file alongside
`spec` so agents can work through gaps in context.

**Why:** a stretched label produces a mislabeled sample. The dataset's value depends on
labels being truthful, observable claims about the training artifact.

### TSPEC-13 — Labels require observable classification evidence

First check every target label's eligibility under
[SPEC-3](spec-general.md#spec-3--most-specific-does-not-mean-leaf). Organizational descriptors
cannot label a target even when their field is relevant to the standard. A specialization family
can be eligible without being a leaf; choose a narrower descriptor only when the competency
justifies it.

A true statement about the source standard is not automatically a valid labeled competency. For
every active target, the expected matched generator-view artifact must expose enough visual
or necessary textual clues for a combination of labels to be reasonably identifiable and defendable.

When the intended label is not actually elicited by the rendered task, select the most
specific label that is. If the required evidence cannot exist in any image medium (would require a video), 
suggest to use `beyondScope`; if the concept is missing from the ontology or implementation, 
use the corresponding todo export.

### TSPEC-14 — Dimension cardinality and conjunction

Every active production target contains at least one Area and at least one Ability. Scope is
zero-or-more: add one only when the competency has a meaningful contextual, representational,
range, constraint, or challenge discriminator that preserves the nature of the mathematical task
under [SPEC-11](spec-general.md#spec-11--area-changes-task-nature-scope-changes-task-context).

Do not impose an upper bound or designate a primary label in any dimension. Multiple Areas,
Scopes, or Abilities on one target are conjunctive claims: the final matched artifact must make
every one true and observable. Alternative variants belong in separate builder permutations under
[TSPEC-4](#tspec-4--build-permutations-programmatically).

### TSPEC-7 — Categorize each competency into exactly one export

| Addressable in the dataset medium? | Can the ontology express it? | Does a generator + view pair match it? | Goes to               |
|------------------------------------|------------------------------|----------------------------------------|-----------------------|
| No                                 | —                            | —                                      | `beyondScope`         |
| Yes                                | Yes                          | Yes                                    | `spec`                |
| Yes                                | Yes                          | No                                     | `implementationTodos` |
| Yes                                | No                           | —                                      | `ontologyTodos`       |

`ontologyTodos` entries retain `{ standardId, title, description }` for exact leaf coverage
and reference one shared `ontology: OntologyPackage`. Define each ontology package once with
a stable id, non-empty description, and non-empty changes. Every change names exactly one
`Area`, `Scope`, or `Ability` dimension and one or more proposed entity names. Consolidate
all entities for the same dimension into one change.

Multiple leaf TODOs may reference the same package when one coherent ontology change serves
them. This authored package identity drives CLI grouping and the Standards Explorer backlog;
tooling must not reconstruct ontology ownership from standard clusters.

```typescript
const areaUnitOntology = defineOntologyPackage({
    id: 'unit-square-area-measurement',
    description: 'Model area measurement through iteration of unit squares.',
    changes: [
        { dimension: 'Area', entities: ['UnitIteration'] },
        { dimension: 'Scope', entities: ['AreaMeasurement', 'UnitSquares'] }
    ]
});

export const ontologyTodos: OntologyTodo[] = [
    toOntologyTodo(
        '3.MD.C.5a',
        'Unit square as an area unit',
        areaUnitOntology,
        'Define a unit square as one square unit of area.'
    ),
    toOntologyTodo(
        '3.MD.C.5b',
        'Area from unit-square coverage',
        areaUnitOntology,
        'Relate exhaustive unit-square coverage to the numerical area.'
    )
];
```

`beyondScope` entries use the same descriptive shape. They are intentional exclusions, not
backlog items. A leaf standard may have one competency in `beyondScope` and a different
competency in `spec`, but each individual competency still belongs to exactly one export.

Define every implementation package once with a stable, descriptive id, a non-empty
description, and non-empty generator and view module lists. Each module role declares one
strategy:

- `reuse` — use the named existing module without changes;
- `expand` — extend the named existing module;
- `new` — create the named module.

Reference that definition from `toImplementationTodos` directly where the exported
`implementationTodos` array is assembled. Multiple target definitions may reference the same
implementation when they form one coherent delivery package; a package may list multiple
generators or views. Tooling and `/implement-spec` consume this authored package instead of
reconstructing ownership from target prefixes.

```typescript
const numberLineImplementation = defineImplementationPackage({
    id: 'number-line-arithmetic',
    description: 'Add a number-line layout for representation and arithmetic.',
    generators: [
        { module: 'writing', strategy: 'reuse' },
        { module: 'arithmetic-ops-pairs', strategy: 'reuse' }
    ],
    views: [{ module: 'operations-number-line', strategy: 'new' }]
});

export const implementationTodos: ImplementationTodo[] = [
    ...toImplementationTodos(
        '2.MD.B.6-number-line-arithmetic',
        numberLineArithmeticBuilder,
        numberLineImplementation,
        'Show directional jumps, endpoints, an equation, and an answer that agree.'
    )
];
```

Confirm the middle column empirically rather than by inspection. During the two-pass authoring
workflow, `npm run report:matching-diff -- --spec=<module> --plan=<planName>` includes both
active targets and implementation TODOs; an implementation TODO should have no pair, while
an active target must have its intended path. Use `npm run show:matching -- --spec=<module>`
for the detailed active-target probes. Audit the complete matched-pair set: every additional
generator-view match must also be a genuine realization of the target.

### TSPEC-8 — Definitions must be distinct; exact semantic identities must be declared

No two target definitions may define an identical **set** of permutations — such definitions
are indistinguishable by the ontology, and this is an error.

An identical permutation set is only a structural collision; it does **not** establish semantic
equivalence. Declare equivalence only when the **complete authored competencies** are
indistinguishable: they require the same mathematical work, learner action and domain. Each
definition must imply the whole of the other. Their parent source leaves may differ because
one leaf can contain several separately authored competencies (TSPEC-3).

The declaration applies only to the named target definitions. It does not equate their parent
standards or cover requirements represented by sibling definitions or other dispositions.
For example, the same written addition/subtraction competency can occur in two grades while
model explanation, strategy use and fluency requirements remain separate.

Do not declare equivalence for partial overlap between authored competencies, containment,
different required ranges, an implementation-truncated common subset, or a missing ontology
distinction. Resolve those cases by refining truthful labels or parking the affected competency
in the appropriate TODO export. A reason must explain the shared complete competency and any
important parent-standard requirements outside it, rather than merely citing identical labels.

Definitions that merely *overlap* in some permutations are legitimate (e.g. related
standards across grades). Overlapping permutations are deduplicated to one representative
target and reported as **warnings**, not errors.

During target authoring, run the advisory analysis to surface less obvious similarities:

```bash
npm run analyze:target-distinctness -- --spec=<module> --plan=<planName>
```

It reports identical, contained, overlapping, and one-label-adjacent definitions together
with stable discriminator labels. Findings require review but are not validation errors.

When two definitions represent complete authored competencies that satisfy that semantic test and are
therefore deliberately identical, declare them in `equivalentTargets`:

```typescript
export const equivalentTargets: TargetEquivalence[] = [
    { targets: ['<definition-prefix-a>', '<definition-prefix-b>'], reason: '<why the identity is deliberate>' }
];
```

The declaration keeps every standard id visible in the coverage visualization while telling
the validator the identity is intentional. It is cross-checked: an equivalence naming an
unknown definition, or one whose definitions no longer share an identical permutation set,
is reported as stale.

### TSPEC-10 — Union membership is declared, not hardcoded

Every spec module is one education standard that contributes to the **union dataset**
(`out/dataset/`), unless it declares otherwise in a `_module.ts` file:

```typescript
export const isolated = true;    // never merges into the union
export const unionOrder = 200;   // merge precedence; lower merges first
```

Files prefixed with `_` describe the module rather than contributing targets, so the
target-bearing loaders skip them — a `_module.ts` must **not** export `spec`.

- **`isolated`** — excludes the module's samples from released data.
- **`unionOrder`** — defaults to 100, ties broken by module name. When adding a standard,
  declare a **higher** value than the established ones, so they keep their samples and the
  newcomer contributes only its delta.

**Why:** standards overlap heavily. Precedence decides which standard keeps a shared
exercise, so leaving it implicit would let adding one standard silently reshuffle another's
contribution.

### TSPEC-9 — Validation

`npm run check:standards-spec -- --spec=<module>` always runs every check: target ID
uniqueness (the sole gatekeeper — `loadTargets` itself is permissive), label set
normalization, intra-target permutation uniqueness, definition distinctness, and inverse
matching coverage. Every normalized active target must have at least one semantically
compatible generator/view path; a zero-match target is invalid even though forward
generation would otherwise omit it silently.

Follow with `npm run check -- --spec=<module>` for the repository-wide checks.

Standards-spec checks enforce structural eligibility under SPEC-3 through the pinned ontology
library. Whether an eligible descriptor is justified by the target's competency remains authoring review.

---

## Audit

- [ ] **TSPEC-1** — the file exports only the five contract names, each with its correct type.
- [ ] **TSPEC-2** — `spec` has no alias export; every live target is reachable through `spec` alone.
- [ ] **TSPEC-3** — one builder per competency, derived from leaf standards, not one per standard.
- [ ] **TSPEC-4** — permutations are built with `addLabels`/`applyLabelVariants` (or reviewed `applyUpperRangeVariants`) and mapped via `toTargets` or `toImplementationTodos`; range expansion has source review and generator guarantees; ontology gaps use `defineOntologyPackage`/`toOntologyTodo`; no hand-written target arrays.
- [ ] **TSPEC-5** — no id is hand-written or position-derived; every id came out of `toTargets` or `toImplementationTodos`.
- [ ] **TSPEC-6** — no label is broader, narrower, or otherwise adjusted to make a target match; gaps are parked with a TODO or a todo export.
- [ ] **TSPEC-7** — every competency sits in exactly one of the four disposition arrays, every implementation TODO references a valid authored definition with explicit module strategies, every ontology TODO references a valid authored ontology package, and matching is confirmed via `npm run show:matching` for addressable competencies.
- [ ] **TSPEC-8** — no two definitions share an identical permutation set unless their complete authored competencies mutually imply one another and the identity is declared in `equivalentTargets` with a reason; parent-standard requirements outside those definitions remain separate, and partial overlap, containment, current-support coincidence, and missing distinctions are not equivalence.
- [ ] **TSPEC-9** — `npm run check:standards-spec -- --spec=<module>` confirms structural validity and at least one compatible generator/view path for every active target; `npm run check -- --spec=<module>` passes.
- [ ] **TSPEC-10** — a new standard declares a `unionOrder` above the established ones; union membership follows module metadata; no `_module.ts` exports `spec`.
- [ ] **TSPEC-13** — every active label is structurally eligible under SPEC-3 and reasonably identifiable and defendable from visual or textual evidence in the expected matched artifact; no target relies on hidden context.
- [ ] **TSPEC-14** — every active target contains at least one Area and Ability; Scope is used only when a meaningful same-task discriminator exists; multiple labels in any dimension are treated as a conjunction without a primary label.
