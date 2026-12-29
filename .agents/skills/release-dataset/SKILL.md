---
name: release-dataset
description: "/release-dataset [releaseTag] - Prepare, validate, publish, monitor, and verify an EduGraph dataset release, or safely retry a failed release. Use for version-tag releases to Hugging Face, GitHub Releases, and the production coverage explorer."
---

# Release Dataset

Orchestrate an EduGraph dataset release without bypassing canonical generation, the
committed VQA cache, or the repository's publication workflows. Use the non-isolated modules in
[declared union order](../../../src/lib/spec-catalog.ts) for release preflight. The joint
release covers CCSS and KMK. The first module enters the shared planner for all consumers.

## 1. Read the Current Release Contract

Read these files before acting; treat them as the source of truth when they differ from
this skill:

- `README.md`, especially VQA audit and coverage-explorer behavior.
- [Release verification](../../../docs/content-authoring.md#release-verification) for the checks between content acceptance and tagging.
- `docs/harness/release.md` for release automation, `docs/harness/validation.md` for dataset validation, `docs/harness/generation.md` for canonical generation, and `docs/harness/harness-changes.md` for the choice between a graph rebuild, a reset and `--force`.
- `.github/workflows/release.yml` for gates, tag syntax, publication order, and outputs.
- `.github/workflows/deploy.yaml` for the production explorer handoff.
- `package.json` for the ontology dependency and available commands.

Never reproduce Hugging Face uploads, GitHub Release assets, or Firebase deployment by
hand when the workflows can perform them.

## 2. Inspect Without Mutating

Before proposing a release:

1. Run `gh auth status` and verify Docker is available.
2. Inspect `git status --short --branch`, the current branch, `HEAD`, `origin/main`, and
   recent version tags.
3. Require a clean worktree on `main`, with `HEAD == origin/main`. Preserve and report any
   user changes; do not stash, discard, or include them automatically.
4. Verify that the `Validate Main` workflow succeeded for the exact `HEAD` SHA. If it has
   not, wait for it or diagnose it before continuing.
5. Derive a candidate tag from the ontology version in `package.json` and existing dataset
   revisions. Tags must match `vMAJOR.MINOR.PATCH` or `vMAJOR.MINOR.PATCH-NN`. Show the
   candidate and evidence; let the user resolve any ambiguity.
6. Check whether the candidate already exists locally, on `origin`, as a GitHub Release,
   or in a prior release workflow run. Existing state selects the retry path below.

All inspection and local validation before tag publication must remain reversible.

## 3. Run the Local Release Preflight

Use the [same preparation as CI](../../../docs/harness/release.md#rehearse-a-release).
Work in a clean clone of the verified main commit. Leave an existing local store intact.

1. Run `npm ci`, install the pinned graph validator and run the strict label-architecture
   gate for **each** eligible module before canonical generation. The current modules are
   shown below. Check the selection against the candidate's declared union order.

   ```bash
   python -m pip install 'jsonschema==4.25.1'
   npm run audit:label-architecture -- --spec=ccss --strict
   npm run audit:label-architecture -- --spec=kmk --strict
   ```

2. Supply the intended tag and full SHA to the local release command. For a cold rehearsal,
   start without `out/` or a restored image cache. No tag or upload is created.

   ```bash
   npm run prepare:release -- --revision=<candidate-tag> --source-sha=<sha>
   npm run verify:release -- --revision=<candidate-tag> --source-sha=<sha> --digest=<printed-sha256>
   ```

   Preparation rebuilds from the committed draw lock and pin. One strict offline audit
   checks the physical pool, original QA records and all consumer references. Inspect
   every eligible module's split results, the single merged union, separate per-module
   index validations and the trace of all authored IDs. Verify the graph, schema, manifest,
   label lenses, coverage bundles and compatibility aliases. Missing exact target evidence
   or any failed check blocks publication. The lens contract remains `SPEC-13`.
3. Retain the receipt digest and `temp/release-assets/receipt.json` outside the upload
   trees. Compare the PNG and metadata digests with incremental generation at the same
   revision. Run `npm run report:churn -- --spec=<module> --ref=<previous-tag>` per
   eligible module. Investigate every unexpected discrepancy before tagging.
4. Confirm the worktree remains clean. Keep generated output in `out/` and `temp/`
   outside Git. Verify exact-HEAD `Validate Main` again if the candidate changed.

Do not create or push the release tag until all these checks pass and the user approves
the specific tag and SHA.

### Repairing VQA Cache Findings

Treat `audit:dataset` as read-only evidence. Distinguish missing entries, stale entries,
actual VQA failures, and structural or renderer failures before proposing a remedy.

Live validation sends uncached images to Gemini and mutates committed cache files. State
the number and nature of affected samples and obtain explicit user consent immediately
before running:

```bash
npm run validate:dataset -- --spec=<affected-module>
```

Authored model inputs are automatic graph inputs: targets, generator/view specs and schemas,
generator/view local import and asset closures, the used semantic records from the exact pinned ontology, checklists, the
dedicated evaluator prompt, and canonical environment identities. Build, matching, planning,
cache, validation, workflow, and unrelated toolchain code are machinery and are deliberately not
hashed into model identity or inspected for automatic invalidation. The engineer or agent owns the
decision to use `--rebuild-graph` after machinery that can alter graph construction or matching.
This reconstructs the complete graph and compares it with the previous graph; it does not discard
reusable artifacts. Use clean `--from-lock` reconstruction for the shared release. The release workflow always reconstructs and compares the complete graph,
so never rely on a development observation for release admission.

Checklist, ontology-context, image, label, and evaluator-prompt changes create automatic VQA cache
misses. After a response-schema, pass/fail implementation, evaluator model, or validation-pipeline
behavior change, run validation with `--rebuild-graph --force`; `--rebuild-graph` reconstructs and
compares dependency state, while `--force` independently obtains fresh judgments for otherwise unchanged keys. Obtain
explicit user consent before that external Gemini operation. After validation:

1. Rerun `audit:dataset` and require exact passing coverage.
2. Run `report:churn` and explain additions, removals, and changed images.
3. Inspect the diff. Commit only intended physical-owner records under `cache/vqa-validation/`.
4. Push `main` and wait for `Validate Main` to pass on the new exact SHA.
5. Repeat release preparation and verification at the new SHA, including after a cache repair.

Never weaken, skip, or convert the strict audit to report-only for a release.

## 4. Publish the Tag

Immediately before publication, present a compact release checkpoint containing:

- proposed tag and target SHA;
- ontology dependency version;
- clean/synchronized worktree state;
- exact-HEAD `Validate Main` result;
- canonical sample and VQA audit totals, pin and local receipt digest.
- split/churn findings;
- merged asset-index totals, exact-target coverage result, and validated lens catalog identity;
- expected destinations: Hugging Face, GitHub Release, and Firebase explorer.

Ask for explicit confirmation to create and push the tag. A remote tag starts an external,
partly irreversible publication workflow; earlier approval to prepare a release is not
sufficient for this step.

After confirmation, create an annotated tag on the verified SHA and push that exact ref:

```bash
git tag -a <releaseTag> -m "Dataset release <releaseTag>"
git push origin refs/tags/<releaseTag>
```

Do not push unrelated branches or tags.

## 5. Monitor and Verify the Release

Monitor the tag-triggered `Release Dataset to HuggingFace` run through every stage. Report
meaningful checkpoints without flooding the user:

1. quality gates;
2. canonical generation;
3. committed VQA cache audit against the exact VQA keys in the release dependency graph;
4. merge, per-standard index checks, coverage validation and agreement with the local receipt digest.
5. Hugging Face publication;
6. GitHub Release publication;
7. explorer deployment dispatch.

If the workflow fails, inspect `gh run view <runId> --log-failed`, identify the failing
stage, and stop publication work until the cause is understood.

After success, verify:

- the GitHub Release is public, non-draft, and non-prerelease;
- every file in the local receipt's GitHub inventory is attached with matching bytes,
  including the catalog, all selected bundles, CCSS aliases, index, graph, schema,
  release manifest and lens catalog.
- the tag-pinned Hugging Face `label-lenses.json` matches the GitHub asset byte-for-byte,
  with the intended dataset revision, source SHA, and ontology version;
- the local and remote annotated tag dereference to the intended SHA;
- the triggered `Deploy Coverage Explorer to Firebase Hosting` workflow succeeds;
- `main` is still clean and synchronized.

Return links to both workflow runs and the GitHub Release, plus the published tag and SHA.

## 6. Retry a Failed Release Safely

Classify existing release state before changing a tag:

- **Transient workflow failure, unchanged source:** keep the tag and use the
  `workflow_dispatch` input `release_tag` to retry the existing tag. Do not rebuild release
  artifacts manually:

  ```bash
  gh workflow run release.yml --ref main -f release_tag=<releaseTag>
  ```
- **Source or cache fix required, nothing published:** fix and validate `main` first. Only
  after showing that no Hugging Face tag or GitHub Release was published, ask explicit
  permission to delete and recreate the local and remote failed tag at the corrected SHA.
- **Any destination was published:** do not rewrite or delete the tag automatically. Report
  the exact state of GitHub, Hugging Face, and Firebase and agree on a recovery plan with
  the user; normally publish a new dataset revision.

For retry decisions, inspect the Hugging Face dataset's tag state through its API or CLI in
addition to GitHub. Absence of a GitHub Release alone does not prove that publication never
started because Hugging Face precedes GitHub Release creation in the workflow.

Before deleting a failed tag, resolve and display its exact local and remote targets. Delete
only the named tag. Never use a wildcard or remove any release artifact merely because the
workflow failed.

## Completion Report

Summarize:

- release tag and commit SHA;
- local preflight and CI audit totals;
- publication and deployment status with links;
- any cache repair and its churn;
- final worktree state;
- any intentionally stopped local development service that the user may restart.
