# CCSS Content baseline

[Migration history](../018-multiple-standards.md) · [Capture script](../../../scripts/capture-ccss-baseline.mjs) · [Explorer guide](../../harness/standards-explorer.md)

On December 28, 2026, two independent Preview rebuilds agreed with the [published release](https://github.com/christian-bick/edugraph-dataset/releases/tag/v0.40.0-01).
**All 2,547 production label sets had released evidence.** The explorer counted **461 of 467 leaves** as fully covered. Four leaves mix active and excluded competencies, one is entirely excluded, and one needs analysis.

## Inputs and comparison

| Input | Captured value |
|---|---|
| Preview checkout | `516ff2b436ae76ea8561c2e2320fc5ff369a3bd8`, Node 24.19.0 |
| Released snapshot | `v0.40.0-01` at `7c736069ebee5a0e33cb6cb87bc9283919aba59c` |
| Ontology | `edugraph-ts` v0.40.0, used semantics SHA-256 `fb77fd502c7811161423d8437c1bfa058c929f2ea52821ef2ad5facaa21c53b2` |
| [Canonical CCSS tree](../../../public/coverage/ccss-tree.json) | 763,979 bytes, SHA-256 `404c46f9aa2885828e086e21ef5dbfab67e271c448fc6648c561c8c8ab619663` |
| [Release manifest](https://github.com/christian-bick/edugraph-dataset/releases/download/v0.40.0-01/coverage-manifest.json) | Schema 4, inputs 5, `standards-coverage-v5`, SHA-256 `897f8eb4451273b4a490af96c4e419bb25424122419a11e22d03c2b2a5609052` |
| Shared coverage core | `b79bdec1d0847647d0552bd5d44b5ff25f1ab0b2712ae52b1648455122134b18` |
| [Released index](https://github.com/christian-bick/edugraph-dataset/releases/download/v0.40.0-01/asset-index.json) | Schema 1, `christian-bick/edugraph-exercises` at `v0.40.0-01`, SHA-256 `878805e28334c4c5ffbe20f02dc849a4516e1cebdc54541991d8b87ad02ab424` |

Both full Preview builds used `--rebuild-graph` without grade filters or a local asset override. Both passed `validate:coverage` with the same existing warning about Modeling. The trees, coverage entries, tasks and all metadata except `generated_at` matched across the two previews and the release. All three manifests had the same core key. Channel, source ref, commit and publication time were checked separately from the semantic comparison. The four files served by the deployed explorer matched the release asset checksums.

## Source and dispositions

The 737 source records include 342 terminal standards, 124 substandards under 43 parents and the terminal high school category `M`. Count each terminal ID once. The 287 K–8 leaves and 180 high school leaves come from the source map. The [validator’s K–8 fallback](../../../src/scripts/validate-coverage.ts) assumes 288, so compare exact IDs during migration.

| Grade or high school category | Leaves | Fully covered | Active definitions | Authored permutations |
|---|---:|---:|---:|---:|
| K | 24 | 22 | 34 | 132 |
| 1 | 23 | 23 | 49 | 195 |
| 2 | 27 | 25 | 48 | 216 |
| 3 | 33 | 33 | 58 | 306 |
| 4 | 34 | 34 | 63 | 418 |
| 5 | 34 | 34 | 67 | 136 |
| 6 | 42 | 42 | 83 | 192 |
| 7 | 37 | 36 | 73 | 218 |
| 8 | 33 | 33 | 72 | 159 |
| N · Number and Quantity | 30 | 30 | 74 | 86 |
| A · Algebra | 31 | 31 | 60 | 104 |
| F · Functions | 40 | 40 | 72 | 212 |
| M · Modeling | 1 | 0 | 0 | 0 |
| G · Geometry | 44 | 44 | 100 | 198 |
| S · Statistics and Probability | 34 | 34 | 55 | 80 |
| **Total** | **467** | **461** | **908** | **2,652** |

- **Mixed scope** applies to `K.CC.B.4b`, `2.OA.B.2`, `2.NBT.A.3` and `7.EE.B.3`. They have 3, 3, 12 and 65 active permutations respectively. `2.OA.B.2` has two exclusions.
- **Fully excluded** applies to `K.CC.B.4a`, which requires observing spoken counting. Together the five affected leaves have six exclusions. The nested parent `K.CC.B.4` contributes no separate leaf.
- **Analysis needed** applies to `M` alone. The sole backlog entry is `task-analysis-HS`. The mapper follows its parent to `HS`, which has level Grade, causing the cluster-level warning. Neither implementation nor ontology TODOs have any packages.
- **Equivalence** has 17 declarations involving 34 definition prefixes. For example, `1.OA.C.6-subtraction-make-ten` and `2.OA.B.2-subtraction-make-ten` retain separate source associations. Overlapping permutations can also share a representative without full equivalence.

<details>
<summary>Exact terminal IDs by grade and high school category</summary>

```text
K (24)
K.CC.A.1 K.CC.A.2 K.CC.A.3 K.CC.B.4a K.CC.B.4b K.CC.B.4c K.CC.B.5 K.CC.C.6
K.CC.C.7 K.OA.A.1 K.OA.A.2 K.OA.A.3 K.OA.A.4 K.OA.A.5 K.NBT.A.1 K.MD.A.1
K.MD.A.2 K.MD.B.3 K.G.A.1 K.G.A.2 K.G.A.3 K.G.B.4 K.G.B.5 K.G.B.6

1 (23)
1.OA.A.1 1.OA.A.2 1.OA.B.3 1.OA.B.4 1.OA.C.5 1.OA.C.6 1.OA.D.7 1.OA.D.8
1.NBT.A.1 1.NBT.B.2a 1.NBT.B.2b 1.NBT.B.2c 1.NBT.B.3 1.NBT.C.4 1.NBT.C.5 1.NBT.C.6
1.MD.A.1 1.MD.A.2 1.MD.B.3 1.MD.C.4 1.G.A.1 1.G.A.2 1.G.A.3

2 (27)
2.OA.A.1 2.OA.B.2 2.OA.C.3 2.OA.C.4 2.NBT.A.1a 2.NBT.A.1b 2.NBT.A.2 2.NBT.A.3
2.NBT.A.4 2.NBT.B.5 2.NBT.B.6 2.NBT.B.7 2.NBT.B.8 2.NBT.B.9 2.MD.A.1 2.MD.A.2
2.MD.A.3 2.MD.A.4 2.MD.B.5 2.MD.B.6 2.MD.C.7 2.MD.C.8 2.MD.D.9 2.MD.D.10
2.G.A.1 2.G.A.2 2.G.A.3

3 (33)
3.OA.A.1 3.OA.A.2 3.OA.A.3 3.OA.A.4 3.OA.B.5 3.OA.B.6 3.OA.C.7 3.OA.D.8
3.OA.D.9 3.NBT.A.1 3.NBT.A.2 3.NBT.A.3 3.NF.A.1 3.NF.A.2a 3.NF.A.2b 3.NF.A.3a
3.NF.A.3b 3.NF.A.3c 3.NF.A.3d 3.MD.A.1 3.MD.A.2 3.MD.B.3 3.MD.B.4 3.MD.C.5a
3.MD.C.5b 3.MD.C.6 3.MD.C.7a 3.MD.C.7b 3.MD.C.7c 3.MD.C.7d 3.MD.D.8 3.G.A.1
3.G.A.2

4 (34)
4.OA.A.1 4.OA.A.2 4.OA.A.3 4.OA.B.4 4.OA.C.5 4.NBT.A.1 4.NBT.A.2 4.NBT.A.3
4.NBT.B.4 4.NBT.B.5 4.NBT.B.6 4.NF.A.1 4.NF.A.2 4.NF.B.3a 4.NF.B.3b 4.NF.B.3c
4.NF.B.3d 4.NF.B.4a 4.NF.B.4b 4.NF.B.4c 4.NF.C.5 4.NF.C.6 4.NF.C.7 4.MD.A.1
4.MD.A.2 4.MD.A.3 4.MD.B.4 4.MD.C.5a 4.MD.C.5b 4.MD.C.6 4.MD.C.7 4.G.A.1
4.G.A.2 4.G.A.3

5 (34)
5.OA.A.1 5.OA.A.2 5.OA.B.3 5.NBT.A.1 5.NBT.A.2 5.NBT.A.3a 5.NBT.A.3b 5.NBT.A.4
5.NBT.B.5 5.NBT.B.6 5.NBT.B.7 5.NF.A.1 5.NF.A.2 5.NF.B.3 5.NF.B.4a 5.NF.B.4b
5.NF.B.5a 5.NF.B.5b 5.NF.B.6 5.NF.B.7a 5.NF.B.7b 5.NF.B.7c 5.MD.A.1 5.MD.B.2
5.MD.C.3a 5.MD.C.3b 5.MD.C.4 5.MD.C.5a 5.MD.C.5b 5.MD.C.5c 5.G.A.1 5.G.A.2
5.G.B.3 5.G.B.4

6 (42)
6.RP.A.1 6.RP.A.2 6.RP.A.3a 6.RP.A.3b 6.RP.A.3c 6.RP.A.3d 6.NS.A.1 6.NS.B.2
6.NS.B.3 6.NS.B.4 6.NS.C.5 6.NS.C.6a 6.NS.C.6b 6.NS.C.6c 6.NS.C.7a 6.NS.C.7b
6.NS.C.7c 6.NS.C.7d 6.NS.C.8 6.EE.A.1 6.EE.A.2a 6.EE.A.2b 6.EE.A.2c 6.EE.A.3
6.EE.A.4 6.EE.B.5 6.EE.B.6 6.EE.B.7 6.EE.B.8 6.EE.C.9 6.G.A.1 6.G.A.2
6.G.A.3 6.G.A.4 6.SP.A.1 6.SP.A.2 6.SP.A.3 6.SP.B.4 6.SP.B.5a 6.SP.B.5b
6.SP.B.5c 6.SP.B.5d

7 (37)
7.RP.A.1 7.RP.A.2a 7.RP.A.2b 7.RP.A.2c 7.RP.A.2d 7.RP.A.3 7.NS.A.1a 7.NS.A.1b
7.NS.A.1c 7.NS.A.1d 7.NS.A.2a 7.NS.A.2b 7.NS.A.2c 7.NS.A.2d 7.NS.A.3 7.EE.A.1
7.EE.A.2 7.EE.B.3 7.EE.B.4a 7.EE.B.4b 7.G.A.1 7.G.A.2 7.G.A.3 7.G.B.4
7.G.B.5 7.G.B.6 7.SP.A.1 7.SP.A.2 7.SP.B.3 7.SP.B.4 7.SP.C.5 7.SP.C.6
7.SP.C.7a 7.SP.C.7b 7.SP.C.8a 7.SP.C.8b 7.SP.C.8c

8 (33)
8.NS.A.1 8.NS.A.2 8.EE.A.1 8.EE.A.2 8.EE.A.3 8.EE.A.4 8.EE.B.5 8.EE.B.6
8.EE.C.7a 8.EE.C.7b 8.EE.C.8a 8.EE.C.8b 8.EE.C.8c 8.F.A.1 8.F.A.2 8.F.A.3
8.F.B.4 8.F.B.5 8.G.A.1a 8.G.A.1b 8.G.A.1c 8.G.A.2 8.G.A.3 8.G.A.4
8.G.A.5 8.G.B.6 8.G.B.7 8.G.B.8 8.G.C.9 8.SP.A.1 8.SP.A.2 8.SP.A.3
8.SP.A.4

N (30)
N-RN.A.1 N-RN.A.2 N-RN.B.3 N-Q.A.1 N-Q.A.2 N-Q.A.3 N-CN.A.1 N-CN.A.2
N-CN.A.3 N-CN.B.4 N-CN.B.5 N-CN.B.6 N-CN.C.7 N-CN.C.8 N-CN.C.9 N-VM.A.1
N-VM.A.2 N-VM.A.3 N-VM.B.4a N-VM.B.4b N-VM.B.4c N-VM.B.5a N-VM.B.5b N-VM.C.6
N-VM.C.7 N-VM.C.8 N-VM.C.9 N-VM.C.10 N-VM.C.11 N-VM.C.12

A (31)
A-SSE.A.1a A-SSE.A.1b A-SSE.A.2 A-SSE.B.3a A-SSE.B.3b A-SSE.B.3c A-SSE.B.4 A-APR.A.1
A-APR.B.2 A-APR.B.3 A-APR.C.4 A-APR.C.5 A-APR.D.6 A-APR.D.7 A-CED.A.1 A-CED.A.2
A-CED.A.3 A-CED.A.4 A-REI.A.1 A-REI.A.2 A-REI.B.3 A-REI.B.4a A-REI.B.4b A-REI.C.5
A-REI.C.6 A-REI.C.7 A-REI.C.8 A-REI.C.9 A-REI.D.10 A-REI.D.11 A-REI.D.12

F (40)
F-IF.A.1 F-IF.A.2 F-IF.A.3 F-IF.B.4 F-IF.B.5 F-IF.B.6 F-IF.C.7a F-IF.C.7b
F-IF.C.7c F-IF.C.7d F-IF.C.7e F-IF.C.8a F-IF.C.8b F-IF.C.9 F-BF.A.1a F-BF.A.1b
F-BF.A.1c F-BF.A.2 F-BF.B.3 F-BF.B.4a F-BF.B.4b F-BF.B.4c F-BF.B.4d F-BF.B.5
F-LE.A.1a F-LE.A.1b F-LE.A.1c F-LE.A.2 F-LE.A.3 F-LE.A.4 F-LE.B.5 F-TF.A.1
F-TF.A.2 F-TF.A.3 F-TF.A.4 F-TF.B.5 F-TF.B.6 F-TF.B.7 F-TF.C.8 F-TF.C.9

M (1)
M

G (44)
G-CO.A.1 G-CO.A.2 G-CO.A.3 G-CO.A.4 G-CO.A.5 G-CO.B.6 G-CO.B.7 G-CO.B.8
G-CO.C.9 G-CO.C.10 G-CO.C.11 G-CO.D.12 G-CO.D.13 G-SRT.A.1a G-SRT.A.1b G-SRT.A.2
G-SRT.A.3 G-SRT.B.4 G-SRT.B.5 G-SRT.C.6 G-SRT.C.7 G-SRT.C.8 G-SRT.D.9 G-SRT.D.10
G-SRT.D.11 G-C.A.1 G-C.A.2 G-C.A.3 G-C.A.4 G-C.B.5 G-GPE.A.1 G-GPE.A.2
G-GPE.A.3 G-GPE.B.4 G-GPE.B.5 G-GPE.B.6 G-GPE.B.7 G-GMD.A.1 G-GMD.A.2 G-GMD.A.3
G-GMD.B.4 G-MG.A.1 G-MG.A.2 G-MG.A.3

S (34)
S-ID.A.1 S-ID.A.2 S-ID.A.3 S-ID.A.4 S-ID.B.5 S-ID.B.6a S-ID.B.6b S-ID.B.6c
S-ID.C.7 S-ID.C.8 S-ID.C.9 S-IC.A.1 S-IC.A.2 S-IC.B.3 S-IC.B.4 S-IC.B.5
S-IC.B.6 S-CP.A.1 S-CP.A.2 S-CP.A.3 S-CP.A.4 S-CP.A.5 S-CP.B.6 S-CP.B.7
S-CP.B.8 S-CP.B.9 S-MD.A.1 S-MD.A.2 S-MD.A.3 S-MD.A.4 S-MD.B.5a S-MD.B.5b
S-MD.B.6 S-MD.B.7
```

</details>

## Matching and published evidence

The 2,652 authored permutations produced 3,268 target–generator–view matches. Collapsing 105 repeated label sets left 2,547 production permutations and 3,033 matches across 757 distinct generator–view pairs. No active permutation lacked a match. The [coverage mapper](../../../src/lib/standards-coverage.ts) retains the original leaf associations. Those associations agreed with the authored label multisets for all 467 leaves.

The [asset evidence check](../../../src/lib/asset-index.ts) found zero missing production targets. The index had exactly the same 2,547 requested label sets. Its 7,400 references identified 7,364 distinct paths by split and filename. Train contained 3,001 questions and 3,001 solutions. Validation contained 681 of each. This check counted published index entries and did not download or audit image bytes.

### Reproducible fingerprints

The [capture script](../../../scripts/capture-ccss-baseline.mjs) writes these JSON records under `temp/iqb-baseline/`. Each digest uses [digestIdentity](../../../src/lib/content-identity.ts) on the parsed value with its array and key order preserved. The files are formatted for inspection, so hashing the formatted bytes gives a different result.

| Record | SHA-256 |
|---|---|
| `groups` · leaf IDs grouped by source ancestors | `1b7ebd3347875246e84d9a689ab8cfaf3cff76ee1ceb0b396c7d71c5e3d2694b` |
| `authored` · leaf, definition, permutation, sorted labels and representative | `94720a40b0cf0eb4d91552ec966c18fcdb5d99861c4aa78b3ac401658514dfd4` |
| `todos` · implementation, ontology and exclusions | `5125b3ae2db557ceca6660dcdcc00770a33df0fae806e3627bc2c84c2b0e36a8` |
| `equivalences` · declarations with reasons | `e5d0bd9196d590ce0ff40048e0fa33a4adf970290ea0a1cbf086ab2ed9040780` |
| `backlog` · task identities and content | `c217a19db80cf613eb9a5bdd7b31f7377ebd96a6dc19669d3cde71d1520aa27a` |
| `requested` · unique sorted label sets | `fbbd64f76ae3279858eb2a4ad8936b717e62cd4e3310df35deb4d814fa1775a4` |
| `matched` · representative IDs and their sorted generator–view pairs | `8b66af8f7a3a2cbdfd36ef0937043e05a4bbf9f5ce096bac25154c399a934211` |
| `missing` · exact requested sets without evidence | `4f53cda18c2baa0c0354bb5f9a3ecbe5ed12ab4d8e11ba873c2f11161202b945` |
| `coverage` · full projection excluding generation time | `00229a7c65c2521e5aa5ccab6c0d8a0a25ee814ba0a4c42b0447bc9be8a5afaa` |

## Browser and refresh measurements

The [December benchmark](../../history/017-standards-explorer.md) used the same 2,547 label groups.
These runs used the production build at the Preview checkout, fresh headless Chromium 148.0.7778.96
pages at 1440 × 900, no throttling, the rebuilt Preview triple and released index served from disk,
and no external requests. Startup runs from navigation to the first row and then the released revision
in the DOM. Each interaction spans the captured event through two animation frames.

| Action | Three runs (ms) | Median (ms) |
|---|---|---:|
| First Kindergarten list | 122.5, 102.8, 101.1 | 102.8 |
| List and released revision | 141.7, 120.9, 120.4 | 120.9 |
| Open High School, 192 rows | 34.4, 33.3, 35.1 | 34.4 |
| Select `A-SSE.A.1` | 29.6, 30.0, 30.0 | 30.0 |
| Enter `a`, 384 matches | 57.6, 60.5, 55.6 | 57.6 |

Two runs recorded long tasks of 51 and 53 ms. A separate set during concurrent builds and
snapshot preparation took 108–115 ms for search. Compare under similar machine load.

For local refresh, the [refresh entry point](../../../src/scripts/refresh-local-explorer.ts) used a read-only
CCSS generation from another worktree (`14becbc9155ddb4404c78e73a9c86f7fce0f74dbdd6d85e0b111004bf1ce92ad`).
Only the asset builder's input root and temporary output directories were redirected. The cold run
took 74.23 s. Three unchanged refreshes took 13.10, 14.13 and 12.75 s, including process startup.
All three hit the observation and core, hard-linked 7,364 PNGs and wrote zero image bytes.

## Repeat the capture

Use the [original capture checkout](https://github.com/christian-bick/edugraph-dataset/tree/6bf0f86cdaf7f7eac9127ed19606022c66303caa).
It includes the script and the CCSS-only explorer format that these measurements describe.

From the repository root with the locked dependencies installed, place `asset-index.json` in `temp/iqb-baseline/` and the release’s `ccss-tree.json`, `ccss-coverage.json` and `coverage-manifest.json` in `temp/iqb-baseline/release/`. Use the four [pinned release assets](https://github.com/christian-bick/edugraph-dataset/releases/tag/v0.40.0-01). All remaining steps run offline.

```powershell
$task = 'temp/iqb-baseline'
$sha = git rev-parse HEAD
foreach ($run in 'preview', 'repeat') {
    npm run generate:standards-explorer -- --output-dir=$task/$run --channel=preview --source-ref=working-tree --source-sha=$sha --core-cache-dir=$task/core --rebuild-graph
    npm run validate:coverage -- --coverage-dir=$task/$run --core-cache-dir=$task/core --rebuild-graph
}
npx vite-node -c vite.node.config.js scripts/capture-ccss-baseline.mjs
npx vitest run src/standards-explorer/model.test.ts src/standards-explorer/store.test.ts src/lib/standards-coverage.test.ts src/lib/spec-validator.test.ts src/lib/asset-index.test.ts
```

Compare `summary.json` with the fingerprints above. `matching.json` includes each authored permutation’s pairs and plan hashes. The comparison targets the original CCSS snapshot format. A later intentional schema or identity change calls for comparing the equivalent CCSS projection and reviewing any changed fields.

All 99 tests in the five suites passed. Fixtures exercise legacy schema 2 Release and schema 4 Preview, reject a legacy Preview and mismatched channels, and cover mixed scope, partial implementation, analysis-needed entries, declared equivalences and missing evidence. The deployed release itself uses schema 4.
