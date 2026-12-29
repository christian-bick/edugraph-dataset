# EduGraph contributor guide

For installation, the published dataset and the coverage explorer, start with the [project README](../README.md).
Use the [command reference](commands.md) to look up an npm script or the [content authoring guide](content-authoring.md) to take a target from planning through verification.

## How generation works

A competency target in `src/spec/<module>/` describes what a learner should do and which ontology labels an exercise must support. Matching selects compatible generator and view capabilities declared in their `spec.ts` files. The generator produces a canonical mathematical problem. The view determines how to present it and what action the learner takes. The orchestrator resolves the labels and uses Playwright to capture the rendered question and solution. The [label architecture](label-architecture.md) explains who owns each claim and what evidence the learner sees.

Each standard contributes targets to one [shared evidence pool](harness/generation.md#shared-evidence) in `out/.shared-evidence/`. The planner binds each eligible request to physical draws. Visual QA evaluates question and solution images separately against their checklists. Reports follow a standard's references even if another standard owns every image. The release projects eligible standards into `out/dataset/` once. See [dataset identity](harness/dataset-identity.md) for what makes a sample reproducible and [validation](harness/validation.md) for how judgments are cached.

## Which files to load

Use [/review-docs](../.agents/skills/review-docs/SKILL.md) to review documentation structure, rule ownership and task routing.

### Content authoring and review

Use [/review-dataset](../.agents/skills/review-dataset/SKILL.md) for a change spanning targets, content families or generator/view pairs. It delegates individual modules to the generator and view reviews. Every review includes the [human approval check](harness/checks.md#human-approval-for-policy-changes).

Generator modules live in `src/generators/<category>/<generator>/` and views in `src/visuals/views/<category>/<view>/`. When creating a module, start with the shared implementation rules, then read the spec and implementation references for its role. For a full module review, inspect the spec, implementation, generator tests and any view checklist that apply.

| Task | Read |
| --- | --- |
| Plan or author competency targets | [Target spec rules](target-spec.md). For a new standard, use the [Pass 1 plan template](target-spec-plan-template.md) with [/create-spec-from-standard](../.agents/skills/create-spec-from-standard/SKILL.md). |
| Resolve target TODOs or repair failing samples | Use [/implement-spec](../.agents/skills/implement-spec/SKILL.md) for implementation TODOs, [/update-ontology](../.agents/skills/update-ontology/SKILL.md) for ontology TODOs, or [/fix-spec](../.agents/skills/fix-spec/SKILL.md) with the [debugging guide](content-authoring.md#debugging) for existing matches that fail. |
| Assign labels across a target, generator and view | [Label architecture](label-architecture.md) and the [interactive label policy](label-policy.html) for dependencies, activation, coverage exemptions and lens membership. |
| Write or review `spec.ts` | [Shared spec rules](spec-general.md) plus the [generator](spec-generator.md) or [view](spec-view.md) spec rules. |
| Write or review a view’s `checklist.md` | [Visual checklist rules](checklist-view.md). |
| Implement or review `generator.ts` and its tests | [Shared implementation rules](implementation-general.md) and [generator implementation rules](implementation-generator.md). Use [/update-generator](../.agents/skills/update-generator/SKILL.md) or [/review-generator](../.agents/skills/review-generator/SKILL.md). |
| Implement or review a view | [Shared implementation rules](implementation-general.md) and [view implementation rules](implementation-view.md). Use [/update-view](../.agents/skills/update-view/SKILL.md) or [/review-view](../.agents/skills/review-view/SKILL.md). |
| Test a module or verify a completed change | [Test tiers](content-authoring.md#tests) and the [inner loop and completion gate](content-authoring.md#inner-loop-and-completion-gate). |

### Harness guides

Load the guides for the area you are changing or debugging. Use [/review-harness](../.agents/skills/review-harness/SKILL.md) to review architecture across the affected entry points and their consumers. When changing shared machinery under `src/lib`, `src/scripts`, `src/validation` or `src/types`, or build, test and render configuration, also read [After changing the harness](harness/harness-changes.md). The [/update-harness skill](../.agents/skills/update-harness/SKILL.md) walks through the change and its verification.

| Task | Read |
| --- | --- |
| Place shared code or review an import between the harness, content modules, CLI commands or browser | [Module dependencies](harness/module-dependencies.md) and [/review-harness](../.agents/skills/review-harness/SKILL.md) |
| Trace shared types, schema resolution or annotation assembly | [Problems, payloads and capabilities](harness/concepts.md) |
| Debug a target, a match or outstanding target TODOs | [Targets and matching](harness/targets-matching.md). For changes to matching, also read [capability resolution](harness/concepts.md) and [dataset identity](harness/dataset-identity.md). |
| Change generation, sample keys, seeds, splits, manifests, the union or stores | [Dataset identity](harness/dataset-identity.md) and [generation and storage](harness/generation.md) |
| Debug VQA, audit images or datasets, or interpret churn, split and coverage reports | [Validation, audits and reports](harness/validation.md) |
| Change a static check, a label audit, test configuration, the delta gate or the documentation gate | [Checks and repository tools](harness/checks.md) |
| Add or rename an agent skill, or change how Claude Code finds the skills in `.agents/skills/` | [Skill link for Claude Code](harness/checks.md#srcscriptslink-claude-skillsts) |
| Change the standards explorer, coverage snapshots or their generation | [Standards explorer](harness/standards-explorer.md) |
| Release a dataset or change CI or deployment | [Release guide](harness/release.md) and [/release-dataset](../.agents/skills/release-dataset/SKILL.md) |

## Rule IDs

Authoring references define rules in their **Rules** sections and end with an **Audit** section for reviews. Cite the stable ID in findings. IDs are append-only and retired IDs stay unused.

| Applies to | ID prefixes |
| --- | --- |
| Competency targets | `TSPEC-n` |
| Module specs | `SPEC-n` (shared), `SPEC-Gn` (generator), `SPEC-Vn` (view) |
| Visual checklists | `CHK-Vn` |
| Module structure and implementation | `IMPL-n` (shared), `IMPL-Gn` (generator and tests), `IMPL-Vn` (view) |

## Plans and history

The [backlog](plan/README.md) tracks open investigations, deferred work and the classifier handoff. The [history](history/README.md) records architectural and harness decisions. To archive a completed plan, follow the [chapter conventions](history/README.md#writing-project-history) and the [/archive-plan skill](../.agents/skills/archive-plan/SKILL.md).
