# Instructions for Coding Agents

## 1. Interaction with the User

- **Respect Questions:** When asked questions, answer the question and make helpful suggestions. Never start coding without explicit confirmation when asked questions.
- **Changes to the rules:** Obtain explicit human approval for the specific change before editing agent instructions, permissions, or rules that decide whether work passes review. Every review reports the [policy change inventory and human decision](docs/harness/checks.md#human-approval-for-policy-changes).
- **Provide Summaries:** When performing coding tasks, always provide a brief summary and explanation of your changes. Highlight key findings and decisions you have made autonomously on the way.
- **Ask for Help:** When you keep failing on a task, stop and explain the issue. Ask for human expert opinion and collaboratively solve particularly hard tasks.

## 2. General Coding Instructions

- **Planning:** Make a plan and weigh options before starting larger codings tasks.
- **Commits:** By default, commit completed work automatically in small, logical chunks. Keep each commit focused on one coherent change.
- **Code Organization:** Prefer loose coupling, high composability and clear separation of concerns.
- **Functional Style:** Prefer short, chainable and pure functions with well-scoped responsibilities.
- **Naming:** Prefer self-explaining and concise names. Add code docs to inherently complex functions and classes.
- **Tests:** Generate and execute unit tests for all code in `lib`, and generator modules using the `{filename}.test.ts` convention in the same directory. Unit tests must achieve high coverage. `npm run test:coverage` measures and gates generators only. For `lib` code, measure the module you changed, e.g. `npx vitest run src/lib/cli.test.ts --coverage --coverage.include=lib/cli.ts`.
- **Temporary Files:** Never write scratch files to the repository root. Captured command output, logs, intermediate data and any other throwaway artifact belongs in `./temp/` (gitignored) — e.g. `npm run check > temp/check-output.txt`, not `> check_output.txt`. Generated dataset artifacts are the exception and belong in `./out/`, written by the pipeline scripts rather than by hand. Give every task its own folder, `temp/<task>/`, and keep all of its scratch files there. Vitest's root is `src`, so a relative path in a Vitest option such as `--coverage.reportsDirectory` resolves against `src` and ends up in `src/temp/`; pass `../temp/<task>/...` or an absolute path instead. Clean up scratch files you no longer need. `npm run prune:temp` previews the entries of `temp/` and `src/temp/` in which nothing was created or modified for 14 days, and `npm run prune:temp -- --apply` deletes them.

## 3. Specific Project and Coding Documentation

Before executing any tasks always make yourself familiar with the project:

- **ALWAYS read the README.md** to make yourself familiar with the artifact usage and general project context
- **Always read the [contributor guide](docs/README.md)** for the architecture and use its task table to select further reading.
- **Load the applicable authoring references** before writing or reviewing a module spec, view checklist, generator, view or competency target. Cite the stable rule ID when reporting a violation. Follow the [content-authoring workflow](docs/content-authoring.md) when changing modules or targets.
- **Load the matching harness guide** before changing or debugging shared types, generation, validation, matching, checks, the explorer or release workflows.

Update the document that owns each change. Keep architecture and task routing in the contributor guide, authoring rules in their references, and the shared content workflow in the authoring guide. Document npm scripts in the [command reference](docs/commands.md) and their mechanisms in the relevant harness guide.
