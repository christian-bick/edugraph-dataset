---
name: review-docs
description: "/review-docs [path or change] - Review EduGraph documentation for ownership, task routing, stable rule IDs and agreement with the current commands and workflows."
---

Start with the [contributor guide](../../../docs/README.md). For a named file or change, review its owning document and follow the affected links, including links into a moved or renamed section. For a repository-wide review, work through the contributor index, the plans and history indexes, and the skills that consume them.

## Documentation checklist

- [ ] **Reader and route.** The [project README](../../../README.md) serves dataset users with setup, usage and public outputs. The contributor guide explains the architecture and routes contributors by task. Follow the relevant task as a new contributor would. A harness guide should be reachable from the task it explains.
- [ ] **One owner per instruction.** The [content-authoring workflow](../../../docs/content-authoring.md) owns the steps shared by content tasks. The authoring references own the rules. Skills and other guides link to the owner where the reader needs to act. Check repeated instructions for conflicting requirements or stale copies. [Repository instructions](../../../AGENTS.md)
- [ ] **Stable rules and audits.** In an authoring reference, find each rule under **Rules** and its checklist item in the closing **Audit**. Compare changed IDs with the base revision for renumbering or reuse of retired IDs. Check that citations in skills and diagnostics still support the claims they accompany. Apply this structure to the rule references only. [Rule ID conventions](../../../docs/README.md#rule-ids)
- [ ] **Commands and mechanisms.** Each npm script has an entry in the [command reference](../../../docs/commands.md). Its harness guide explains how it works. Check changed flags, defaults, paths and examples against the actual entry point in [package.json](../../../package.json) and its parser or tests.
- [ ] **Open work and history.** Follow unresolved tasks to the [backlog](../../../docs/plan/README.md). For an archived milestone, check its landing date and place in the numbered index, its before/after account, decisions and outstanding follow-ups. Coverage-only additions belong in release notes. [History conventions](../../../docs/history/README.md#writing-project-history)

## Verification and findings

Run `npm run check:docs` from the repository root. Read its errors and warnings separately. It checks local links, anchors, rule citations, guide indexing and command inventory. Verify the destination and meaning of changed links and the accuracy of their text by inspection. External Markdown fetch and anchor failures are warnings. [Documentation gate](../../../docs/harness/checks.md#srcscriptsvalidate-docsts)

Lead with findings. Give the file and line, the owning convention, the consequence for the reader, and the smallest correction. Record the scope and gate result, including anything you could not verify. A review request produces findings. Apply edits when requested.
