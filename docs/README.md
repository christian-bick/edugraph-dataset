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
- [Label-policy reference](label-policy.html) — interactive source-backed dependency graph,
  activation and coverage exemptions, lens membership and implemented annotation examples.
- [target-spec.md](target-spec.md) — authoring competency targets under `src/spec/`.
- [target-spec-plan-template.md](target-spec-plan-template.md) — required Pass 1 structure for
  reviewable standard-to-target plans.

## Open and deferred work

The [remaining-work index](plan/README.md) tracks the generation-harness rollout, deferred coverage
and content choices, and the downstream classifier handoff. The [held-out coverage plan](plan/held-out-coverage.md)
defines a future investigation of missing validation evidence. CCSS implementation and ontology
TODO exports are empty. The [classifier handoff](plan/classifier-lenses.md) describes work owned
by edugraph-classify.

## Project history

The [history index](history/README.md) records major changes to architecture, design, structure
and harness logic. Dataset and standards additions belong in release notes when they only extend
coverage. Detailed working logs stay in Git; supporting artifacts remain separate from the chapters.

Plans and history are consumers of the authoring rules, not local rule definitions. The
documentation gate checks their links and rule citations recursively, alongside Markdown in
skills. They do not require normative Audit sections.

### Writing project history

Name chapters `NNN-important-chunk-of-work.md`, starting at `001`, and order them by when the
milestone landed. Include its date or date range in the chapter. Use Git and the implemented
change to establish chronology, not the date a plan was written or archived. Keep numbering
consecutive after additions or removals: renumber affected chapters and update their links
together. Keep the history index in the same order; `README.md` and supporting artifacts are
outside this sequence.

Each chapter describes a lasting architectural, design, structural or harness change. Adding
grades, standards, generators, views or exercises without such a change does not qualify; those
additions are captured in release notes. For mixed work, record the enduring design decision,
using content examples only where they explain it. Combine related plans and routine corrections
into a coherent change rather than creating a chapter for every plan, commit or release.
Use this simple structure, with short narrative paragraphs:

1. **Before:** the previous state and the limitation that motivated the work.
2. **After:** the resulting architecture, design, structure or harness behavior.
3. **Important decisions:** the consequential work, choices and tradeoffs connecting those states.
4. **Follow-up**, when needed: concrete unresolved work discovered along the way, linked to the
   current backlog. Accepted limitations are decisions, not automatically new tasks.
5. **Learnings**, when needed: specific lessons useful for future work.

Keep chapters easy to read, usually about 150–300 words. Write a history, not an execution log:
omit test-coverage statistics, validation runs and their results, retry diaries, sample inventories
and routine implementation detail. Reference commits and files sparingly, only for code central
to the change. Explain superseded decisions in their historical context rather than presenting
them as current policy.

The [`/archive-plan` skill](../.agents/skills/archive-plan/SKILL.md) converts completed design and
architecture plans into this format. Preserve genuine unfinished work in [the backlog](plan/README.md)
before removing a completed plan. Keep useful supporting artifacts under `history/artifacts/`;
the numbered chapters should stand on their own without requiring readers to inspect those artifacts.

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
