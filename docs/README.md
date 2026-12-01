# EduGraph Reference Library

Normative rules for authoring generator and view specifications and implementations, plus
the visual checklist required for every view.

[DOCS.md](../DOCS.md) remains the entry point for architecture, the script reference, and
end-to-end workflows. This library holds the *rules* those workflows enforce.

## The matrix

|                    | General (both roles)                                     | Generator                                                      | View                                                 |
|--------------------|----------------------------------------------------------|----------------------------------------------------------------|------------------------------------------------------|
| **`spec.ts`**      | [spec-general.md](spec-general.md)                       | [spec-generator.md](spec-generator.md)                         | [spec-view.md](spec-view.md)                         |
| **`checklist.md`** | —                                                        | —                                                              | [checklist-view.md](checklist-view.md)               |
| **Implementation** | [implementation-general.md](implementation-general.md)   | [implementation-generator.md](implementation-generator.md)     | [implementation-view.md](implementation-view.md)     |

Generator- and view-specific spec and implementation references assume their general
companion. The view checklist reference is standalone because generators have no VQA
checklist.

Standing outside the matrix, because it describes standards rather than modules:

- [label-architecture.md](label-architecture.md) — conceptual map for cross-role ownership,
  matching, payload/projection boundaries, observable evidence, and dataset identities.
- [Deterministic labelling overview](plan/deterministic-labeling-overview.html) — self-contained
  visual guide with interactive range examples, task-family decisions and version-pinned sources
  for the `codex/label-dependency-audit` branch.
- [target-spec.md](target-spec.md) — authoring competency targets under `src/spec/`.
- [target-spec-plan-template.md](target-spec-plan-template.md) — required Pass 1 structure for
  reviewable standard-to-target plans.

## Open and deferred work

The [open-work index](plan/README.md) links the remaining ontology reviews and deferred
equivalence, content, regression, and maintenance work.

- [Numeric resolution and label-policy review](plan/numeric-resolution-and-label-policy-review.html)
  — current dependency graph, policy options and task boundaries for fine-tuning, followed by
  before/after examples of shared label determination. Earlier label ablations remain as historical evidence.
- [Optional label lenses and dataset consolidation](plan/optional-label-lenses.md) — agreed
  presence-based supervision, revalidated annotation guarantees, and the dataset implementation
  plan. The first stage reconstructs the current graph and activation policy with equivalent
  behavior. The shared optional-lens source implementation now supersedes the review's
  domain-prohibition proposals. The scoped migration verifies 270 annotation repairs with all
  4,884 images and mathematical tasks unchanged. A subsequent six-image table-heading repair
  also passes verification. Broader geometry and measurement quantity profiles are implemented
  and accepted locally in final generation `2cc4bbf7…`, including replay, VQA, exact cache
  coverage and export checks. Rejected `fe4086…` and intermediate `ded3b468…` preserve the
  histogram, target-admission and prism-instruction findings that prompted the final repairs.
- [Optional-lens quantity contracts](plan/optional-lens-quantity-contract-review.md) — approved
  quantity boundaries, implemented weighted profiles and before/after examples; production
  matching/sampling evidence and three acceptance findings. Final verification retains 1,547
  target sets across 2,024 routes and accepts all 4,884 rows. The 125 new cache records have
  1,349 defendable label judgments and no new uncertainty. Publication remains separate.

- [Area-based lens entry review](plan/area-lens-entry-review.md) — implemented numeric and operand
  entries, symbolic-width exemption, before/after profile repairs and canonical regeneration.
  The previous-policy accepted baseline passes replay, VQA, exact cache coverage and local
  union/index checks for all 4,884 rows; this is not acceptance of the later optional-lens migration.
  Remaining semantic and held-out coverage limitations are recorded explicitly.

## Completed plans and verification records

- [Ontology v0.37 adoption](history/ontology-v037-adoption.md) — forward rollback of v0.36's
  arithmetic-evaluation structure, retaining v0.35 placements, with formal-companion activation.
- [Ontology v0.36 adoption](history/ontology-v036-adoption.md) — arithmetic-evaluation organization,
  preserved matching and annotations, and the refreshed activation comparison.
- [Ontology v0.35 adoption](history/ontology-v035-adoption.md) — arithmetic-expression membership
  and the expanded writing-number hierarchy, with its intermediate verification record.
- [Ontology v0.34 adoption](history/ontology-v034-adoption.md) — released package provenance,
  the focused writing-number hierarchy and operand-width selector integration.
- [Ontology v0.32 candidate adoption](history/ontology-v032-adoption.md) — exact preview provenance,
  identifier and semantic migration, current branch integration, and historical dataset verification.
- [Automated rule checks](history/automated-rule-checks.md) — completed dataset consolidation,
  shared validation entry points, and separately deferred semantic reviews.
- [Label-variant matching and constrained generation](history/label-variant-matching.md) — completed
  design, implementation, and rollout of spec predicates, compatible label selections,
  and generation plans.
- [Label-variant integration follow-ups](history/label-variant-followups.md) — completed format rollout,
  numeric repairs, production VQA, and coverage investigation; content expansion is deferred.
- [Explicit producer/view contracts](history/explicit-producer-view-contracts.md) — completed
  producer-family adoption and consumer verification.
- [Payload-family matching and regression](history/payload-family-matching.md) — payload-family
  migration checkpoints, the compatibility case study, and optional synthetic regression work.
- [Performance safeguards and follow-ups](history/improve_performance.md) — the completed migration's contract
  and deferred retention/provenance improvements.

Completed records are archived unchanged in `docs/history/`. Their deferred items remain linked
from `docs/plan/`; neither plans nor history are exceptions to the authoring rules. The documentation
gate checks their links and rule citations recursively, along with Markdown reference material
inside skills. Plans, history, and skills do not define local rules or require normative Audit sections.

## Which files to load

| Task                                          | Load                                                              |
|-----------------------------------------------|-------------------------------------------------------------------|
| Reasoning across targets, generators and views | `label-architecture.md`, then the affected role references       |
| Planning competency targets from a standard  | `target-spec.md` + `target-spec-plan-template.md`                 |
| Authoring competency targets in `src/spec/`   | `target-spec.md`                                                  |
| Auditing or writing a generator `spec.ts`     | `spec-general.md` + `spec-generator.md`                           |
| Auditing or writing a view `spec.ts`          | `spec-general.md` + `spec-view.md`                                |
| Auditing or writing a view `checklist.md`     | `checklist-view.md`                                               |
| Writing or reviewing `generator.ts`           | `implementation-general.md` + `implementation-generator.md`       |
| Writing or reviewing `view.tsx`               | `implementation-general.md` + `implementation-view.md`            |
| Full review of one generator module           | its spec, implementation, and tests + their references            |
| Full review of one view module                | its spec, checklist, implementation + their references            |
| Creating a new module from scratch            | `implementation-general.md` first, then the role's spec + impl    |

## Rule IDs

Every rule carries a stable ID so skills, reviews and findings can cite it without
depending on document section numbers:

| Prefix    | Scope                                    |
|-----------|------------------------------------------|
| `TSPEC-n` | competency target specs (`src/spec/`)    |
| `SPEC-n`  | `spec.ts`, both roles                    |
| `SPEC-Gn` | `spec.ts`, generators only               |
| `SPEC-Vn` | `spec.ts`, views only                    |
| `CHK-Vn`  | `checklist.md`, views only               |
| `IMPL-n`  | module structure, both roles             |
| `IMPL-Gn` | `generator.ts` and its tests             |
| `IMPL-Vn` | `view.html` / `view.tsx`                 |

IDs are append-only. If a rule is retired, leave its ID unused rather than renumbering.

Each rule reference ends with an **Audit** section: the same rules restated as imperative,
verifiable checks. Reviews work from the Audit section; authors work from the Rules
section above it.
