# <Standard> <Grade or File> Target-Spec Plan

<!--
Replace every placeholder and keep the plan section order through Open Questions. Use
"None." for an empty section. Do not copy the final Audit section into `plan.md`.
Keep accepted facts and rationale under Detailed Design Decisions. Put only unresolved,
directly answerable questions under Open Questions, and end every item there with "?".
-->

## Source Scope

| Leaf | Source quotation |
|---|---|
| `<standard-id>` | “<Exact source text needed to justify the covered competencies.>” |

## Proposed Disposition

### Proposed Active Targets

| Prefix / competency | Builder dimensions (permutations) | Required artifact evidence | Expected production matches |
|---|---|---|---|
| `<definition-prefix>` — <competency> | <Shared labels and variant dimensions> (<count>) | <Visible or necessary textual evidence for every claimed label> | `<generator>#<view>` |

### Proposed Beyond-Scope Entries

| Leaf / competency | Reason |
|---|---|
| `<standard-id>` <competency> | <Why the required evidence cannot exist in the dataset medium> |

### Proposed Intentional Equivalences

| Definition pair | Reason |
|---|---|
| `<definition-prefix-a>` ↔ `<definition-prefix-b>` | <Why the complete authored competencies mutually imply one another, and which parent-standard requirements remain separate> |

### Proposed Ontology TODOs

| Leaf / competency | Ontology package | Missing ontology distinction / proposal |
|---|---|---|
| `<standard-id>` <competency> | `<stable-ontology-package-id>` | <Most-specific missing distinction, dimension, proposed entities, and family placement> |

### Proposed Implementation TODOs

Legend: a bare module id has strategy `reuse`; `△` has strategy `expand`; `＋` has strategy
`new`. Treat new module ids as provisional ownership names.

| Leaf / competency | Proposed labels and dimensions | Evidence required from a future artifact | Implementation TODO | Generator | View |
|---|---|---|---|---|---|
| `<standard-id>` <competency> | <Current-ontology labels and variants> | <Evidence the future artifact must expose> | `<stable-implementation-id>` | `<generator>`, △ `<generator>`, or ＋ `<generator>` | `<view>`, △ `<view>`, or ＋ `<view>` |

### Disposition Summary

| Disposition | Definitions/entries | Permutations |
|---|---:|---:|
| `spec` | <count> | <count> |
| `implementationTodos` | <count> | <count> |
| `ontologyTodos` | <count> | n/a |
| `beyondScope` | <count> | n/a |
| `equivalentTargets` | <count> declarations | n/a |

## Detailed Design Decisions

### Ontology Design Decisions

1. **<Decision title>.** <Accepted proposal, alternatives considered, and rationale.>

### Implementation Design Decisions

#### Label Ownership

| Target family | Claim / dimension | Expected capability owner | Required artifact evidence |
|---|---|---|---|
| `<target family>` | `<Area.X>`, `<Scope.Y>`, or `<Ability.Z>` | `<generator>` or `<view>` | <How the final artifact makes the claim observable> |

Give every target claim an expected owner. For every Ability, identify the expected view capability
and task evidence; a task-changing Ability must use a leaf view (`SPEC-V5`, `SPEC-V6`, `TSPEC-13`).

#### Expected Active Matches

- `<target family>` → `<generator>#<view>`.

State the expected added and removed active-pair totals. State that implementation TODOs
must have no genuine production path until their reviewed implementation is complete.

#### Matching-Diff Review

1. <Specific suspicious or boundary match that the generated diff must verify.>

#### Distinctness Review

- <Expected identical, contained, overlapping, or adjacent definitions and their intended disposition.>
- State that predictions do not replace review of `target-distinctness.md`.

## Open Questions

1. Should <one unresolved decision be accepted>?

## Audit

Use this checklist when authoring a plan; do not copy it into the generated `plan.md`.

- [ ] Every covered standard leaf is quoted under Source Scope.
- [ ] Every distinct competency appears in exactly one disposition; no competency is split into active and TODO portions solely at the boundary of current implementation support.
- [ ] Active and implementation targets state labels, permutation dimensions, and observable evidence.
- [ ] Every ontology TODO names a stable package; related leaf entries share the same package id where one ontology change serves them.
- [ ] Every implementation TODO has a stable id and explicit `reuse`/`expand`/`new` ownership for every generator and view.
- [ ] The label-ownership table assigns every target claim to an expected capability owner and identifies the view evidence for every Ability.
- [ ] Every equivalence is a mutual semantic implication between complete authored competencies; parent-standard requirements outside those definitions remain separate. Partial overlap, containment, and identical implementation-truncated subsets remain distinct. Declaration and disposition counts agree with their tables.
- [ ] Detailed Design Decisions contains accepted rationale, matching risks, and distinctness expectations.
- [ ] Open Questions contains only directly answerable questions ending in `?`.
- [ ] No implementation-package summary or pre-ontology permutation projection is included.
