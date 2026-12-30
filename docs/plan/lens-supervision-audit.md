# Where the twelve lenses are already enforced

Evidence for [issue #31](https://github.com/christian-bick/edugraph-dataset/issues/31)
and the [implementation plan](lens-supervision.md).

**The current rules already guarantee some lenses in specific domains.** All 2,842
eligible renderings under `ArithmeticOperations` carry number kind and operand count.
Sign and zero are present on all 2,834 where they are required. The same guarantee
does not extend to each operand width. A perfectly valid division annotation can
omit both division widths, just as an addition annotation does.

## What we measured

The [pinned union](../../data/release/shared-evidence.sha256) has 7,396 physical
renderings, 6,028 train and 1,368 validation. Of these, **4,226** qualify for
[domain coverage](../../src/validation/label-dependency-activation.ts). At least
one resolved Area must fall under Arithmetic or IntuitiveMathematics, and all must
fall under those branches or FormalMathematics. Of the eligible rows, 3,286 have
Arithmetic ancestry and 940 qualify through IntuitiveMathematics alone.

The [dependency rules](../../src/validation/label-dependencies.ts) check presence
within that boundary. The [lens registry](../../src/lib/label-lenses.ts) separately
activates each family supplied in gold, including on the 3,170 outside rows.
We tested how much the shared checks actually guarantee by removing each supplied
family in memory and rerunning the [coverage check](../../src/lib/label-dependency-coverage.ts).

| Lens | Direct checks | Present inside | Absent inside | Removal rejected | Present outside |
| --- | ---: | ---: | ---: | ---: | ---: |
| `numberKind` | 4,148 | 4,148 | 78 | 4,148 | 756 |
| `sign` | 4,140 | 4,140 | 86 | 4,140 | 212 |
| `zero` | 4,140 | 4,140 | 86 | 4,140 | 110 |
| `range` | 4,140 advisory | 4,043 | 183 | 0 | 142 |
| `operandCount` | 3,124 | 3,124 | 1,102 | 3,110 | 104 |
| `base` | 606 | 3,824 | 402 | 606 | 118 |
| `numberRepresentation` | 0 | 3,684 | 542 | 0 | 154 |
| `referenceFrames` | 0 | 164 | 4,062 | 0 | 52 |
| `smallestOperandDigits` | 0 | 1,150 | 3,076 | 796 | 0 |
| `largestOperandDigits` | 0 | 1,620 | 2,606 | 1,250 | 0 |
| `dividendDigits` | 0 | 10 | 4,216 | 0 | 8 |
| `divisorDigits` | 0 | 108 | 4,118 | 74 | 8 |

**Direct checks** count distinct eligible renderings whose assessments name that
lens after exemptions. **Removal rejected** counts eligible renderings where deleting
the entire supplied lens alone caused a strict failure. The four width rows can fail
through a shared requirement even though none has a direct check. A successful
removal only describes the dependency check. A generator, replay check or visual
review may still require that annotation. An absence alone is not a defect.

## Which guarantees survive removal

### Number kind, sign, zero and range

- **LD-NUM-01** fires from Areas alone on 3,908 rows. Another 240 rely on supplied
  annotations. Removing any one of number kind, sign or zero fails wherever that
  lens is required. Removing all four numeric families together disables the trigger
  on 12 rows, four from `measurement-mass` and eight from `time`. All 12 currently
  carry annotations. This is a weakness in detecting future omissions.
- Eight algebraic-expression rows are exempt from sign, zero and range under
  LD-ALGEBRA-POLARITY-01 and LD-ALGEBRA-RANGE-01. Another 78 have no numeric
  trigger. These include the [deferred quantitative cases](README.md#future-coverage-and-content)
  of a calibrated jug and two shape-count tasks, six renderings in total. Other
  tasks in the 78 are qualitative. LD-SIGN-CONFLICT-01 and LD-ZERO-CONFLICT-01
  still reject incompatible supplied labels globally.
- **Range has 97 actual advisory omissions** across 15 generators, 73 train and
  24 validation. The other 86 absences are exempt or untriggered. In training
  instance 0 of `5.NBT.B.5-multiplication-standard-algorithm~71786b7e`, only
  the question supplies `NumbersSmaller1000000`. Keep the documented overflow
  exception separate from the other 96 omissions.
- LD-FRACTION-01 checks a refinement of number kind on 400 rows. All pass.
  Checking presence cannot establish every justified refinement. The stronger
  [SPEC-13 guarantee](../spec-general.md#spec-13--an-annotated-lens-is-complete-and-precise-coverage-only-requires-its-presence)
  depends on the underlying task and tests.

### Operand count and the four width roles

**LD-OPERANDS-01** is triggered by Areas alone on 2,858 renderings. Another 252
depend on a supplied width when count is removed. On 14 more, count is its own
only trigger, six from `decimal-place-comparison`, four from
`rational-decimal-expansions` and four from `real-rational-power-relations`.
Removing count and every width together passes on all 266 rows without an
independent Area trigger, including four standard integer division renderings.

**LD-OPERANDS-02** needs the relevant arithmetic ancestry, integer kinds after
the decimal-notation exception, and a count or width input. LD-SYMBOLIC-WIDTH-01
exempts six of 2,454 triggers. All 2,448 remaining rows satisfy the
[one-of-four requirement](../../src/lib/label-dependencies.test.ts). Removing all
widths while retaining count fails on all 2,448.

| Supplied roles among the 2,448 | All | With literal Division |
| --- | ---: | ---: |
| Largest only | 1,250 | 148 |
| Smallest only | 796 | 136 |
| Largest and smallest | 318 | 0 |
| Divisor only | 74 | 74 |
| Dividend and divisor | 10 | 0 |
| **Total** | **2,448** | **358** |

- All 144 [arithmetic pair](../../src/generators/arithmetic/arithmetic-ops-pairs/spec.ts)
  renderings whose sole Area is Division supply only largest width. The same
  pattern occurs on all 306 with Addition alone. Even adding `SingleDigitDivisor`
  to copies of all 64 direct addition examples in `operations-boxes` and
  `operations-vertical` caused zero dependency failures. This tests the dataset
  validator, independently of the classifier.
- The ten eligible rows with both roles are six [partial quotients](../../src/generators/arithmetic/multi-digit-division/spec.ts)
  and four [standard algorithm](../../src/generators/arithmetic/standard-algorithm-division/spec.ts)
  renderings. Neither algorithm requires literal Division. Partial quotients
  includes Multiplication, Subtraction and Modulo. Eight further partial-quotients
  rows outside the boundary still supply both widths.
- All 98 [measurement divisions](../../src/generators/measurement/measurement-word-problems/spec.ts)
  supply only a divisor width. The shared width rule covers 74 integer-only rows.
  Twelve combine integers with fraction labels and twelve use decimals. The
  generator enforces the divisor across all three profiles.

### Base, representation and reference frames

**LD-POSITIONAL-01** covers 356 rows and **LD-DECIMAL-01** covers 310, with 60
in common. All 606 distinct rows have a base. Another 3,218 eligible rows supply
one voluntarily. Arabic digits alone do not trigger a base requirement.
There is no general representation or frame requirement. LD-FRAME-CONFLICT-01
checks incompatible claims. All 216 supplied frame annotations across the union
are `SingleFrameOfReference`.

These visually checked training questions (instance 0) show why the remaining
omissions require owner review before extending supervision.

| Example | Evidence and gap |
| --- | --- |
| `3.OA.D.8-answer-reasonableness~112ec614`, [word problem](../../src/visuals/views/operations/operations-word-problem-reasoning/spec.ts) | The learner assesses 48 items shared among 3 groups and then 2. Base10 is present, but the representation lens omits the visible Arabic digits entirely. |
| `7.EE.B.3-assess-estimate~3cbae17d`, [temperature estimate](../../src/visuals/views/operations/operations-answer-reasonableness/spec.ts) | The calculation uses −7.68, 2.91 and 0.48 and asks for tenths. Gold supplies RationalNumbers and ArabicNumerals. Review decimal precision and base together. Neither base trigger fires. |
| `5.NF.B.5b-equivalence-unit-scaling~a66b973b`, [fraction bars](../../src/visuals/views/fractions/fractions-equivalence-unit-scaling/checklist.md) | Two proportional bars explicitly share a whole. Frames are absent. The [view](../../src/visuals/views/fractions/fractions-equivalence-unit-scaling/spec.ts) supplies only ArabicNumerals for representation. Check BarModel under SPEC-13 even with today's mask, and review SingleFrameOfReference separately. |

## Effect on the saved classifier output

The [classifier](https://github.com/christian-bick/edugraph-classify/blob/95943f2e75b42a06c342cde154fb9d3559a4a042/src/edugraph_classify/label_lenses.py#L230-L250)
scores a whole lens only when gold supplies a member. On the CCSS `v0.40.0-01`
validation split, 804 of 1,362 images qualify for domain coverage. Of those, 664
currently score as exact matches. **All 664 have at least one prediction in an
absent lens.** Scoring all twelve everywhere inside the boundary would reject
every one of those matches. This measures sensitivity to the scoring change.
It cannot establish how many of those predictions are mathematically wrong.

| Lens | Eligible images without gold in this lens | With a prediction in that absent lens | Currently exact among those |
| --- | ---: | ---: | ---: |
| `numberKind` | 10 | 10 | 8 |
| `sign` | 10 | 10 | 8 |
| `zero` | 10 | 10 | 8 |
| `range` | 34 | 24 | 18 |
| `operandCount` | 200 | 189 | 147 |
| `base` | 66 | 66 | 53 |
| `numberRepresentation` | 108 | 104 | 88 |
| `referenceFrames` | 770 | 705 | 594 |
| `smallestOperandDigits` | 570 | 545 | 448 |
| `largestOperandDigits` | 480 | 450 | 353 |
| `dividendDigits` | 802 | 779 | 647 |
| `divisorDigits` | 788 | 768 | 634 |

Rows overlap. For the issue's narrower set of 514 images, 464 are eligible
and 406 of those currently score as exact. The 50 outside include the 55° + 75°
question, whose AdjacentAngles and AngleCalculation Areas fall under Geometry.

## Reproduction and limits

1. Use [dataset source 039366b7](https://github.com/christian-bick/edugraph-dataset/commit/039366b7f2a8acfab85c253b7ed73a5d9402cdce),
   ontology 0.40.0 and manifest SHA-256
   `b39d0486d0a9db6c227485bc831c41f5dec548080a8a33b435084fb33744bd87`.
   We verified the manifest digest, rebuilt the 3,046 path bindings with
   `assertCurrentEvidence` and ran `inspectLabelDependencies` and
   `summarizeLabelDependencyCoverage` for both consumers. With that snapshot
   active, use `npm run audit:label-dependencies -- --spec=ccss --strict`
   and repeat for `kmk`.
2. Keep pre-draw selections separate from stored renderings. Both standards had
   zero strict failures, conflicts, invalid contexts, incomplete enumerations or
   unresolved inference. All missing assessments were range advisories.

   | Standard | Admitted selections | Selection advisories | Referenced images | Image advisories |
   | --- | ---: | ---: | ---: | ---: |
   | CCSS | 14,801 | 139 | 7,364 | 97 |
   | KMK | 3,039 | 13 | 1,624 | 24 |

3. Use [physical evidence](../../src/lib/evidence-manifest.ts) for the union.
   The 1,592 shared images count once. Preserve split, path and mode. Use
   `activeLensIds` on each original label set. For each present lens drop all
   its members from a copy, retain the original resolved Areas and all other
   labels, and call `assessLabelDependencyCoverage` with `kind: 'sample'` and
   full IRIs. Count strict failures. Repeat for the grouped removals above.
4. For the classifier comparison, verify the saved Q4_K_M predictions and
   paired report against the [run receipt](https://github.com/christian-bick/edugraph-classify/blob/95943f2e75b42a06c342cde154fb9d3559a4a042/experiments/gguf-qwen38-27b-k12-v1-runpod.json).
   Match all 1,362 CCSS validation paths and image hashes, check the lens policy
   hash and active IDs, and reproduce 1,139 exact matches. Intersect ignored
   predictions with each lens. This diagnostic uses saved predictions, with no
   retraining. The union's six additional validation rows are excluded.
