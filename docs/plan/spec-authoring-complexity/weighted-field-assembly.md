# Weighted fields in fraction division

Five fraction specs now use [`weightedNumberField`](../../../src/lib/weighted-profiles.ts).
Each spec supplies an ordered list of profiles and its restrictions.
The helper builds the supported labels, resolver and alternatives from
the same list.

## Fraction division before and after

The [division spec](../../../src/generators/fraction/fraction-division-relations/spec.ts)
keeps all eight restrictions. For example, the common tick on a number
line cannot stand in for a unit operand. The [profile builder](../../../src/generators/fraction/fraction-division-relations/number-profiles.ts)
still decides which original operands qualify and how much probability
each group receives.

```diff
-const choices = divisionNumberProfiles.map(({labels, value, mass}) => [labels, value, mass] as const);
 const restrictions = [
     // All eight restrictions stay here.
 ];
-const resolver = selectWeightedLabelSetMap(choices, {restrictions});
-const alternatives = divisionNumberProfiles.map(({labels}) => labels);

 export const FractionDivisionRelationsGeneratorSchema = {
-    numberProfile: [[...new Set(alternatives.flat())], resolver, alternatives],
+    numberProfile: weightedNumberField(divisionNumberProfiles, restrictions),
     withEquation: [[Area.Equation], hasLabel(Area.Equation)]
 } as const;
```

## What the helper owns

```ts
export function weightedNumberField<Labels extends readonly string[], Value>(
    profiles: readonly {labels: Labels; value: Value; mass: number}[],
    restrictions: readonly LabelChoiceRestriction[]
) {
    const mappings = profiles.map(({labels, value, mass}) => [labels, value, mass] as const);
    const alternatives = profiles.map(({labels}) => labels);
    const resolver = selectWeightedLabelSetMap(mappings, {restrictions});
    return [[...new Set(alternatives.flat())], resolver, alternatives] as const;
}
```

Only the flat list of supported labels loses duplicates. It preserves
first-seen order. Each alternative retains its position and original
label array. The existing resolver receives the values, masses and
restrictions unchanged. The [unit test](../../../src/lib/weighted-profiles.test.ts)
also checks the empty default, equivalent choices and static resolution.

The helper lives beside the resolver in the [spec API](../../../src/lib/weighted-profiles.ts).
The [module boundaries](../../harness/module-dependencies.md) let specs
import this API directly. A category-level math helper cannot import it.
The similarly named [`weightedProfiles`](../../../src/generators/weighted-profiles.ts)
takes `weight` and [rebuilds the planning information](../spec-authoring-complexity.md#the-same-resolver-result-can-hide-different-planning-choices),
which can change the alternatives available to the planner.

## Does it pay for itself?

| Production lines | Before at `df12ca47` | After |
| --- | ---: | ---: |
| [Division](../../../src/generators/fraction/fraction-division-relations/spec.ts) | 34 | 31 |
| [Products](../../../src/generators/fraction/fraction-products/spec.ts) | 24 | 20 |
| [Scaling](../../../src/generators/fraction/fraction-scaling/spec.ts) | 22 | 18 |
| [Product relations](../../../src/generators/fraction/fraction-product-relations/spec.ts) | 23 | 19 |
| [Scale relations](../../../src/generators/fraction/fraction-scale-relations/spec.ts) | 22 | 18 |
| New code in the resolver module | 0 | 11 |
| **Total** | **125** | **117** |

Counts include imports, comments and blank lines. Four calls shrink
from three lines to one. Keeping them on three lines would erase the
eight-line saving. The benefit is removing four copies of the conversion.
The cost is opening the helper to inspect how the three field entries
fit together.

The [original proposal](../spec-authoring-complexity.md#which-helpers-are-worth-sharing)
accepted triples of labels, value and mass. That left every caller to
convert its profiles first. All five callers already have records with
`labels`, `value` and `mass`. A different weight property, a custom
default or a subset of alternatives would need a separate decision.

## Verification against `df12ca47`

All 19 exports kept their names and types. All 2,831 alternatives
resolved to the same values with the same ordering, weights and
restrictions. Across CCSS and KMK the five specs retained all 35 matches
and 34,483 rejections. All 3,721 production plans across both standards
kept their contents apart from source hashes.

The resolver module is imported by 53 generators. Replaying all 1,234
affected draws, including the 66 from the five specs, produced identical
problems, view configurations, annotations and selections.

The canonical renderer regenerated those draws across 119 generator
and view pairs. Comparing the complete snapshots by sample identity
confirmed that all 7,454 samples retained their image bytes, annotations,
review keys and split assignments. The offline audit reused the existing
reviews. The three groups of duplicate images and the one CCSS attempt
warning were already present before this change.

The incremental pipeline keeps untouched samples first and appends
regenerated samples. This changed the line order of both merged
`metadata.jsonl` files. Sorting each file for comparison gave exactly
the same 6,078 training rows and 1,376 validation rows as before.
