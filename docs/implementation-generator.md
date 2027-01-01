# Implementation Rules — Generator

Rules for `generator.ts` and its test suites: the abstract math engine.

**Applies to:** generator implementations, their domain and profile sources, and the tests beside them
**Read with:** [implementation-general.md](implementation-general.md), [spec-generator.md](spec-generator.md)
**Verify with:** `npm run test`, `npm run check:types`

---

## Rules

### IMPL-G1 — A pure mathematical function, with no label parsing

`generator.ts` implements `ProblemGenerator<TData, TConfig>`. It is a **pure mathematical
function** that takes a strongly-typed `config` object and returns a `ProblemStub` or
`null`. It contains **no label parsing logic** — the ontology has already been resolved into
`config` by the schema ([SPEC-G1](spec-generator.md#spec-g1--export-contract)).

Returning `null` is a legitimate outcome: the pipeline retries with the next `attempt`,
which deterministically yields a different draw.

Each retry selects only from the match's authoritative generation plan. Use `null` for numeric
sampling failure, not as the sole definition of a label-expressible compatibility restriction.
Such restrictions belong in the generator spec; implementation guards remain defensive assertions.

### IMPL-G2 — Validate configuration strictly

Import `validateConfigFields` from `../../../lib/errors.ts` — with the correct relative
depth matching the sub-directory structure — and call it at the **beginning** of
`generate(config)` with the required configuration parameters.

It must throw a `GeneratorValidationError` when executed with missing or empty
configuration. **Do not use silent internal fallbacks.**

Generation must not independently randomize a label-bearing field after the plan has selected
its binding. Mathematical variation within that configuration remains seeded generator logic.

### IMPL-G3 — Ontology labels are resolved outside the generator

`generator.ts` returns only canonical mathematical `data`. It never annotates a `ProblemStub`
with ontology labels. The schema resolver records the labels that selected the typed config, and
orchestration combines those resolved capabilities with the matched module capabilities.

If a runtime choice materially changes the competency expressed by the artifact, make that choice
an explicit schema capability so it is resolved before `generate(config)` runs. If the choice only
changes the concrete instance without changing its competency — for example, choosing `23 + 18`
instead of `31 + 7` for the same configured addition range — it remains ordinary generator
variation and does not need an ontology label or an `ontologyNeutral` schema field. The resulting
`problem.data` already makes the choice visible to content and task fingerprinting.

The shared annotation-dependency gate checks every eligible finalized label set. Required-group
presence and declared conflicts use annotations and ontology membership only. Orchestration
does not infer additional labels from the generated payload or rewrite selected claims.
Missing annotations remain findings to repair in the owning declarations; they do not trigger
automatic label completion. Generators still return only mathematical data.

### IMPL-G4 — The math must prove the labels

The properties of the generated problem must strictly adhere to the requested labels. If a
label requests `Area.Addition`, the problem must use addition.

**Why:** this is the core guarantee of the whole dataset — the system is a constraint
satisfier, not a labeller of arbitrary output.

### IMPL-G5 — Test suites

- **`generator.test.ts`** — deeply tests edge cases by passing explicit `config` mocks. It
  must cover mathematical boundaries and edge cases: division by zero, invalid target
  ranges, subtraction yielding negative/zero values under non-negative constraints.
- **`spec.test.ts`** — verifies schema-label resolution using `generateWithLabels` from
  `../../../lib/utils.ts`.
- **Both or either** must include a test asserting that calling `generate` with an empty
  config throws — e.g. `expect(() => generator.generate({})).toThrow()`
  ([IMPL-G2](#impl-g2--validate-configuration-strictly)).

Scope the unit loop to the module during iteration:

```bash
npm run test -- src/generators/[<category>/]<module>/
```

### IMPL-G6 — A payload contract change is a two-module change

The `ProblemStub` data a generator returns is a contract with every view that renders it.
Declare that complete output as a named payload type in `ProblemGenerator<...>`, defined in
`src/types/problems.ts`. Missing or unrecognized declarations fail module validation. The view's
declared payload type must cover that complete output. Its rendering obligation covers every valid
variant that the pair's compatibility rules admit in both modes. See
[SPEC-V6](spec-view.md#spec-v6--an-ability-driven-task-identity-is-a-leaf-view) for the distinction.
When that contract changes — a renamed field, a new required field, a changed shape — the
change is not complete until the consuming views are adopted:

1. Find the consuming views and inspect rejection reasons:
   `npm run show:matching -- --spec=<real-standard>` for the actual consumers. Add `--raw` only when diagnosing
   pre-deduplication source definitions.
2. Update each consuming view for all admitted configurations that produce the changed payload.

**Why:** views consume `problem.data` directly and validate it strictly
([IMPL-V2](implementation-view.md#impl-v2--validate-the-payload-strictly)). A silently
renamed field surfaces as a `ViewValidationError` error card in the dataset, not as a type
error at build time.

### IMPL-G7 — Extend capabilities within a stable payload contract

Prefer extending an existing generator when the new capability preserves the meaning and
structure of its problem payload. Supporting negative values or another operation through
the same `num1`, `num2` and `answer` fields is a capability extension.

Strongly prefer a new generator when the capability requires a materially different
payload shape. A third operand is not a clean extension of a structurally binary payload
whose operands are fixed as `num1` and `num2`; changing those fields to an array or adding
arity-specific fields changes the generator-view contract. A capability from an unrelated
ontology branch is an additional warning that the module is crossing task-family
boundaries.

Separate generators may still share a view when their concrete payload types form a small,
structurally distinguishable union. The established arithmetic pattern is
`ArithmeticPairProblem | ArithmeticTripleProblem` in `ViewTypeMap`: the shared view narrows
the union through `num3`, validates the corresponding fields, and reuses the common layout.

### IMPL-G8 — Payloads are Ability-neutral mathematical models

A generator payload contains the mathematical objects, relations, evidence, and semantic
context needed by its consumers. It does not preselect the learner action: no unknown or
blank position, instruction, prompt direction, requested explanation, hint, or
Ability-specific answer prose. Those decisions belong to the leaf view under
[SPEC-V5](spec-view.md#spec-v5--abilities-are-exclusively-view-owned).

Canonical does not mean flattened. Preserve the structure that proves generator-owned labels:
law applications, equivalent relations, physical-object identity, graph scale, intermediate
steps, or other mathematical witnesses must remain available to every consuming view. A view
cannot preserve evidence it never receives.

Ability neutrality applies to both declarations and the data contract: fields such as
`blankPart`, `question`, or `explanation` must not encode a learner-action decision. If
multiple views need the same mathematical relation, expose that relation canonically and
let each view derive its observable task. Incidental deterministic variation follows the
same ownership boundary: the generator may seed exact canonical instance values, while the
view may seed presentation choices through `payload.seed`.

### IMPL-G9 — Put domain and profile logic beside its owner

The generator entry point validates the resolved configuration and draws the payload. A leaf's `domain.ts` or `numeric-domain.ts` can own the finite mathematical space, its feasibility conditions, sampling weights and indexed draws. A `range-profile.ts` or another named profile module maps supported configurations to range or label choices. Keep catalog-facing declarations cheap to import. Share a domain or profile at category level when sibling modules use the same mathematical contract.

### IMPL-G10 — Test each domain at the appropriate scale

Choose the test for each claim the generator makes.

- **Boundary tests are enough for a local rule.** Use `<file>.test.ts` beside the code for representative inputs, edge cases and rejections. For example, the factor-pair generator must return exactly one pair, `(1, 1)`, for the smallest positive integer. Checking the result for 1 settles that boundary case. [Factor-pair unit test](../src/generators/arithmetic/factor-multiple-relations/generator.test.ts)
- **Write an exhaustive proof when the claim depends on the whole finite domain.** Examples include a complete catalog, profiles that partition outcomes without gaps or duplicates, and exact sampling weights across the domain. Cover the full space in `<file>.proof.test.ts` (or `.tsx` for render checks). For example, the fraction-equivalence proof independently lists all eight expected combinations of fraction and scale factor. It checks that the range with upper bound 5 contains only `1/2 → 2/4` and the range with upper bound 10 contains exactly the other seven. Sampling seeds could miss an omitted combination. [Fraction-equivalence proof](../src/generators/fraction/fraction-equivalence/domain.proof.test.ts)

Use `*.it.test.{ts,tsx}` for end-to-end resolution or projection across modules. Finish generator changes with `check:affected` or `test:all` so related proofs run. The generator coverage gate measures implementation, spec, domain, profile and shared helper sources across all tiers. The [test workflow](content-authoring.md#tests) defines when migration comparison proofs retire.

---

## Audit

- [ ] **IMPL-G1** — `generate` is a pure function of `config`; no ontology label is read, parsed, or string-matched inside it.
- [ ] **IMPL-G2** — `validateConfigFields` is imported at the correct relative depth and called first in `generate`; no silent fallback substitutes for a missing config value.
- [ ] **IMPL-G3** — `ProblemStub` contains only `data`; every competency-changing choice is resolved through the schema before generation, while ontology-neutral instance randomness remains in generator code and is captured by `problem.data`.
- [ ] **IMPL-G4** — the generated math provably satisfies every label the config encodes.
- [ ] **IMPL-G5** — `generator.test.ts` covers the mathematical boundaries; `spec.test.ts` covers schema-label resolution; an empty-config throw is asserted.
- [ ] **IMPL-G6** — when the payload contract changes, check the consuming views with `npm run show:matching`. Each view's declared type covers the new output type, and both modes render the updated payload for every configuration compatibility admits.
- [ ] **IMPL-G7** — capability extensions preserve the payload contract; structurally different problem shapes use a separate generator and share a typed-union view where rendering remains simple.
- [ ] **IMPL-G8** — the payload preserves the structured witnesses for its mathematical labels and semantic context, but contains no Ability-specific prompt, blank, hint, requested reasoning, or answer prose.
- [ ] **IMPL-G9** — the entry point, domain and profile files each own their part of the mathematical contract, with shared logic at the common ownership level.
- [ ] **IMPL-G10** — focused tests cover local rules and their boundaries. Each whole-domain claim has an exhaustive proof that runs through the related or complete gate.
- [ ] `npm run test` and `npm run check:types` pass.
