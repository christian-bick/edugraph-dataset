---
name: review-generator
description: "/review-generator [{moduleName}] [--file=spec|code] - Unified review of generator module(s) under src/generators/ against the EduGraph reference library."
---

Perform a review of generator module(s) under `src/generators/` (identified by `spec.ts` and `generator.ts`). The goal is to enforce mathematical correctness, ontology spec separation of concerns, robust configuration validation, and unit-test coverage of generator behavior.

## Human approval

Follow the [human approval procedure](../../../docs/harness/checks.md#human-approval-for-policy-changes) for the whole change, including delegated reviews. Inspect the Git paths first. If the detector or its execution path changed, use the trusted copy. Otherwise run `npm run review:policy -- --base=<base-commit>`. For changes such as editing the [import rules](../../../lint/module-dependencies.config.js) or [package manifest](../../../package.json), report the path, effect and specific human decision. Ask before editing or signing off on a pending action. Record when no policy changes were found.

## Scope Resolution
- **Specific Leaf Module**: If `{moduleName}` matches a specific leaf module (e.g., `/review-generator arithmetic-ops-pairs`), restrict review to that module.
- **Parent Category**: If `{moduleName}` matches a category directory (e.g., `/review-generator arithmetic`), review all leaf modules under that category.
- **Macro Review (All Modules)**: If `{moduleName}` is omitted (e.g., `/review-generator`), discover and review all generator modules across `src/generators/`.
- **Aspect Filter (`--file`)**: Optionally restrict focus to a single aspect across the selected scope.

---

## Audit Guidelines (Single Source of Truth)

The reference library under `docs/` is authoritative. Load the references for the aspects in scope and work through their **Audit** sections in order.

| `--file` | Files under review                            | Load                                                                       |
|----------|-----------------------------------------------|----------------------------------------------------------------------------|
| `spec`   | `spec.ts`, `spec.test.ts`                     | `docs/spec-general.md` + `docs/spec-generator.md`                          |
| `code`   | Generator, domain and profile sources with their unit and proof suites           | `docs/implementation-general.md` + `docs/implementation-generator.md`      |

Without `--file`, review both aspects. For code reviews, apply [IMPL-G10](../../../docs/implementation-generator.md#impl-g10--test-each-domain-at-the-appropriate-scale) to each claim. Check local rules against their boundary tests and whole-domain claims against the full space covered by their proofs.

When the review traces capability ownership or consuming views across roles, also load
`docs/label-architecture.md` as the conceptual map.

**Reporting**: every finding must cite the rule ID it violates (e.g. `SPEC-G2`, `IMPL-G3`). If something looks wrong but violates no rule, report it as an observation and say so — do not invent a rule ID.

**Keep edits minimal**: do not rewrite, restructure, or remove anything that already complies. Only touch what actually violates a rule.

For a cross-role review, use the review order and terminology from
`docs/label-architecture.md`. The generator-specific report must include:

- a four-way disposition of relevant payload fields as canonical mathematical data,
  calculated/structured evidence, semantic context, or view projection;
- the capability and structured-evidence trace for every affected target claim;
- the real-standard consumer list and adoption impact when the payload contract changes.

Judge those outputs through the loaded Audit sections, especially `SPEC-G3`, `SPEC-11`,
`IMPL-G6`, and `IMPL-G8`; do not restate or reinterpret the rules inside the report. Audit every
`inferredLabels` declaration under `SPEC-12` and the module's annotated lenses under `SPEC-13`.

---

## Automated Verification Tools

Run automated audits and unit tests to complete the review:
- **Spec Overlap & Parameterization Check** (covers `SPEC-7`, `SPEC-8`, and redundant ancestor declarations):
  ```bash
  npm run check:generator-view-specs
  ```
- **Vitest Unit Tests**:
  ```bash
  npm run test:all -- src/generators/[<category>/]{moduleName}/
  ```
