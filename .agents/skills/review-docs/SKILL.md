---
name: review-docs
description: "/review-docs [path or change] - Review EduGraph documentation for ownership, task routing, stable rule IDs and agreement with the current commands and workflows."
---

Start with the [contributor guide](../../../docs/README.md). For a named file or change, review its owning document and follow the affected links, including links into a moved or renamed section. For a repository-wide review, check all three entry points below, then follow their links to the guides, plans, history and skills.

## Human approval

Follow the [human approval procedure](../../../docs/harness/checks.md#human-approval-for-policy-changes) for the whole change, including delegated reviews. Inspect the Git paths first. If the detector or its execution path changed, use the trusted copy. Otherwise run `npm run review:policy -- --base=<base-commit>`. For changes such as editing the [import rules](../../../lint/module-dependencies.config.js) or [package manifest](../../../package.json), report the path, effect and specific human decision. Ask before editing or signing off on a pending action. Record when no policy changes were found.

## Documentation checklist

- [ ] **`AGENTS.md` stays minimal.** Check that each instruction either applies across the repository or tells agents where to find task-specific guidance. Flag detailed procedures and duplicated rules that a link to their owning guide could replace. [Agent instructions](../../../AGENTS.md)
- [ ] **The root `README.md` is user-facing.** Read it as someone trying to find the published dataset, explore its coverage or run dataset generation. Check that setup, usage and public outputs are easy to find, and that contributor procedures point to the contributor guide. [Project README](../../../README.md)
- [ ] **`docs/README.md` is the contributor index.** Check that it gives a brief architecture overview and delegates each task to the reference, workflow, harness guide or skill that owns the details. Pick a task in scope and follow its link from the index. Flag a missing route or a procedure copied into the index. [Contributor guide](../../../docs/README.md#which-files-to-load)
- [ ] **One owner per instruction.** The [content-authoring workflow](../../../docs/content-authoring.md) owns the steps shared by content tasks. The authoring references own the rules. Skills and other guides link to the owner where the reader needs to act. Check repeated instructions for conflicting requirements or stale copies. [Repository instructions](../../../AGENTS.md)
- [ ] **Stable rules and audits.** In an authoring reference, find each rule under **Rules** and its checklist item in the closing **Audit**. Compare changed IDs with the base revision for renumbering or reuse of retired IDs. Check that citations in skills and diagnostics still support the claims they accompany. Apply this structure to the rule references only. [Rule ID conventions](../../../docs/README.md#rule-ids)
- [ ] **Commands and mechanisms.** Each npm script has an entry in the [command reference](../../../docs/commands.md). Its harness guide explains how it works. Check changed flags, defaults, paths and examples against the actual entry point in [package.json](../../../package.json) and its parser or tests.
- [ ] **Open work and history.** Follow unresolved tasks to the [backlog](../../../docs/plan/README.md). For an archived milestone, check its landing date and place in the numbered index, its before/after account, decisions and outstanding follow-ups. Coverage-only additions belong in release notes. [History conventions](../../../docs/history/README.md#writing-project-history)

## Verification and findings

Run `npm run check:docs` from the repository root. Read its errors and warnings separately. It checks local links, anchors, rule citations, guide indexing and command inventory. Verify the destination and meaning of changed links and the accuracy of their text by inspection. External Markdown fetch and anchor failures are warnings. [Documentation gate](../../../docs/harness/checks.md#srcscriptsvalidate-docsts)

Lead with findings. Give the file and line, the owning convention, the consequence for the reader, and the smallest correction. Record the scope and gate result, including anything you could not verify. A review request produces findings. Apply edits when requested.
