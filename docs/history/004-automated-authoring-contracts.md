# Automated authoring contracts

2026-09-13–24

## Before

Authoring rules were enforced unevenly across commands and runtime paths. Shared declarations
could disagree about label ownership or applicability, and a local check could miss a broken
consumer or an unmatched module. Review also mixed mechanically decidable defects with
questions requiring mathematical judgment.

## After

The repository shared deterministic contracts for label eligibility, ownership, applicability,
schema resolution, module structure and target realization. Generation rejected resolved draws
that did not support their target. Documentation discovery also included nested plans and skills.

## Important decisions

The ontology package remained authoritative for descriptor structure and eligibility. Dataset
checks added role and composition constraints without inventing ontology semantics. Shared
indexes and diagnostic logic served both public commands and the architecture audit; no second
matcher or invalidation system was introduced.

Source checks traced resolver origins, aliases and reachable helpers rather than relying on
names alone. Uncertain control flow produced a review question instead of a guessed proof.
Payload compatibility and planned label choices supplied the composition guarantees that
declaration checks alone could not establish. The consolidation closed in `8520366a`.

## Follow-up

Target equivalence remains a semantic decision in the
[maintenance backlog](../plan/README.md#deferred-design-and-maintenance). Existing declarations
describe shared selected competencies, while the written rule asks for equivalent complete
standards. The Grade 2/3 generic written addition/subtraction pair is the weakest case: an
equation with a missing result does not itself establish either standard's broader strategy
requirements. The declarations were retained pending that decision.

## Learnings

Automation can establish consistency of declarations and artifacts. It cannot settle whether
the mathematics supports a label, a view preserves the necessary evidence, or two standards
mean the same thing.
