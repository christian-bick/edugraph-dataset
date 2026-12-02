# Ontology v0.34.0 adoption

Historical checkpoint, 2026-11-30: the v0.34.0 source adoption and coverage checks passed.
Subsequent v0.37.0 integration, canonical acceptance, VQA and release recovery are complete in the
[consolidation history](numeric-annotation-consolidation.md#acceptance-and-release).

## Published package

The [stable ontology release](https://github.com/christian-bick/edugraph-ontology/releases/tag/v0.34.0)
was published from commit `2dc0ef38d0ed970a127a9265889679595f9015af`, following the focused
ontology merge `b76105ad23096b85b8c5db987cea0bd7e9173d22`. Release workflow
[46484020460](https://github.com/christian-bick/edugraph-ontology/actions/runs/46484020460)
passes all seven jobs and publishes eight assets.

`package.json` and `package-lock.json` pin the release's
[`edugraph-ts.tgz`](https://github.com/christian-bick/edugraph-ontology/releases/download/v0.34.0/edugraph-ts.tgz).
The installed package reports `0.34.0`. The lockfile records integrity
`sha512-n+XPcwFgRfC6eLsi7dVQjvTaCsTsYeLTp3aZ68fXOX6psJZAiY3diQzQv5mJG7lHfIuoF9UuPuF9uHMSWi3JVg==`.

## Structural changes and content adoption

`WritingNumbers` is an organizational Area under Intuitive Mathematics. Its three constituents
are `DigitNotation`, `IntegerNotation` and `NumberNameNotation`. Each retains its specialization
of `NumberNotation` and resulting Formal Mathematics ancestry. The broader `NumberNotation`
family keeps its formal placement. The dataset's three-root activation policy continues to use
Arithmetic, Intuitive Mathematics and Formal Mathematics.

The four operand-digit role groups have constituent children and are ineligible as annotations.
Concrete single/multiple-digit descriptors retain their exact-width specializations. The
dataset's `operandDigitSelection` now selects the `OperandDigitCount` structural family through
the ontology's normal eligibility rules. This replaces the explicit eight-descriptor list that
also admitted their specializations. Both approaches reach the same 18 concrete width labels.

The [later consolidation](numeric-annotation-consolidation.md#shared-annotation-logic) completed the
supervision-policy migration. This adoption supplied its corrected ontology structure.

## Verification state

Package installation and published release provenance are verified. All 425 focused tests pass.
Type checks, generator/view checks over 527 modules and 372 compatible pairs, and CCSS target
validation pass. Target validation retains its existing duplicate-cluster warnings.

A captured comparison covers 1,491 descriptor annotation cases. Exactly four change, corresponding
to the four operand-digit role groups becoming invalid annotations. Inputs valid under both
versions have zero evaluation differences. Root-based selection retains the same 18 concrete
width descriptors. Policy identities change as expected. A semantic dependency test confirms that
the eligibility and relation changes invalidate the used matching identity through the ordinary
dependency mechanism.

The complete coverage suite passes all 10,108 tests across 1,079 files in 169.67 seconds, followed
by every generator coverage threshold. Overall coverage is 98.85% statements, 97.27% branches,
100% functions and 99.4% lines. The earlier reconstruction results in the lens plan belong to its
`0.33.0` checkpoint.

Documentation validation passes over 66 scanned files, retaining two historical remote-link
404 warnings. The embedded HTML matches the installed `0.34.0` source and its structural width
selector. Browser checks pass all six rule views and 15 relations at three viewport widths, with
unclipped cards, working local links and zero browser errors. The review data's source hash is
`40287fe28ba9534abb7ceec7245055e3da653bfba18be0b518a1ebf98ec0e752`.

Evidence for the source migration is collected under `temp/ontology-v034-adoption/`, including
`annotation-comparison.json`, `test-coverage.log`, `check-docs.log` and `check-review-browser.log`.
Later dataset and VQA acceptance are recorded in the consolidation history linked above.
