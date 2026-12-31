# Weighted fields in fraction division

**Design preview.** I would keep the field inline for division alone.
Across five fraction specs, I would consider one helper that takes the
profiles directly. The benefit is that an author supplies one ordered
list and the restrictions. The author no longer has to check that the
resolver and the alternatives use the same list in the same order.

## What changes in the spec?

Today the [division spec](../../../src/generators/fraction/fraction-division-relations/spec.ts)
assembles the field around its eight restrictions. The existing
[`selectWeightedLabelSetMap`](../../../src/lib/weighted-profiles.ts)
builds just the resolver. It would stay unchanged.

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

<details>
<summary>Before · Full spec at 37b385a3</summary>

```ts
import {Area, Scope} from 'edugraph-ts';
import {hasLabel} from '../../../lib/resolvers.ts';
import {selectWeightedLabelSetMap} from '../../../lib/weighted-profiles.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';
import {divisionChoices, divisionNumberProfiles} from './number-profiles.ts';

export const spec: GeneratorSpec = {
    generatorId: 'fraction-division-relations',
    generalLabels: [Area.Division, Scope.NumbersWithoutNegatives, Scope.TwoOperands]
};

const choices = divisionNumberProfiles.map(({labels, value, mass}) => [labels, value, mass] as const);
const restrictions = [
    {whenNone: [Area.Multiplication], alternatives: divisionChoices.withoutMultiplication},
    {whenAll: [Area.Multiplication], alternatives: divisionChoices.withMultiplication},
    {whenAll: [Scope.ProperFractions], alternatives: divisionChoices.proper},
    {whenAll: [Scope.ImproperFractions], whenNone: [Scope.ProperFractions],
        alternatives: divisionChoices.improper},
    // The common-part tick is always unit-sized. It cannot supply the unit operand of a unit-division target.
    {whenAll: [Scope.UnitFractions], whenNone: [Scope.ProperFractions, Scope.ImproperFractions], alternatives: []},
    // Fixed denominations and the common tick scale never establish a relation between two original operands.
    {whenAll: [Scope.CommonDenominator], alternatives: divisionChoices.commonDenominator},
    {whenAll: [Scope.RelatedFractions], alternatives: divisionChoices.related},
    {whenAll: [Scope.IntegerNumbers], whenNone: [Scope.FractionNumbers], relation: 'capability' as const, alternatives: []}
];
const resolver = selectWeightedLabelSetMap(choices, {restrictions});
const alternatives = divisionNumberProfiles.map(({labels}) => labels);

export const FractionDivisionRelationsGeneratorSchema = {
    numberProfile: [[...new Set(alternatives.flat())], resolver, alternatives],
    withEquation: [[Area.Equation], hasLabel(Area.Equation)]
} as const;
export type FractionDivisionRelationsGeneratorConfig = ConfigFromSchema<typeof FractionDivisionRelationsGeneratorSchema>;
```

</details>

## Proposed helper

The [division profiles](../../../src/generators/fraction/fraction-division-relations/number-profiles.ts)
already carry `labels`, `value` and `mass`. A file alongside the other
fraction helpers, `src/generators/fraction/weighted-number-field.ts`,
could use those properties directly.

```ts
import {selectWeightedLabelSetMap} from '../../lib/weighted-profiles.ts';
import type {LabelChoiceRestriction} from '../../types/schema.ts';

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

Only the flat list of supported labels loses duplicates, in first-seen
order. Each alternative keeps its original label array and position.
The resolver receives the same values, masses and restrictions as today.
It still owns validation, defaults and groups of equivalent choices.
The existing [`weightedProfiles`](../../../src/generators/weighted-profiles.ts)
takes `weight` and [rebuilds that planning information](../spec-authoring-complexity.md#the-same-resolver-result-can-hide-different-planning-choices).
That can change which alternatives the planner considers eligible.

## After · Full division spec

```ts
import {Area, Scope} from 'edugraph-ts';
import {hasLabel} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';
import {weightedNumberField} from '../weighted-number-field.ts';
import {divisionChoices, divisionNumberProfiles} from './number-profiles.ts';

export const spec: GeneratorSpec = {
    generatorId: 'fraction-division-relations',
    generalLabels: [Area.Division, Scope.NumbersWithoutNegatives, Scope.TwoOperands]
};

const restrictions = [
    {whenNone: [Area.Multiplication], alternatives: divisionChoices.withoutMultiplication},
    {whenAll: [Area.Multiplication], alternatives: divisionChoices.withMultiplication},
    {whenAll: [Scope.ProperFractions], alternatives: divisionChoices.proper},
    {whenAll: [Scope.ImproperFractions], whenNone: [Scope.ProperFractions],
        alternatives: divisionChoices.improper},
    // The common-part tick is always unit-sized. It cannot supply the unit operand of a unit-division target.
    {whenAll: [Scope.UnitFractions], whenNone: [Scope.ProperFractions, Scope.ImproperFractions], alternatives: []},
    // Fixed denominations and the common tick scale never establish a relation between two original operands.
    {whenAll: [Scope.CommonDenominator], alternatives: divisionChoices.commonDenominator},
    {whenAll: [Scope.RelatedFractions], alternatives: divisionChoices.related},
    {whenAll: [Scope.IntegerNumbers], whenNone: [Scope.FractionNumbers], relation: 'capability' as const, alternatives: []}
];

export const FractionDivisionRelationsGeneratorSchema = {
    numberProfile: weightedNumberField(divisionNumberProfiles, restrictions),
    withEquation: [[Area.Equation], hasLabel(Area.Equation)]
} as const;
export type FractionDivisionRelationsGeneratorConfig = ConfigFromSchema<typeof FractionDivisionRelationsGeneratorSchema>;
```

The spec still explains why a unit tick cannot qualify as a unit operand.
A reader checking that rule can stay here. A reader checking the order of
the three parts of the field now has to open the helper.

## Does it pay for itself?

| Code counted | Current | Helper taking triples | Helper taking profiles |
| --- | ---: | ---: | ---: |
| Division spec alone | 34 | 32 | 31 |
| New helper alone | 0 | 11 | 12 |
| Division including helper | 34 | 43 | 43 |
| Three specs including helper | 80 | 83 | 81 |
| Five specs including helper | 125 | 122 | 118 |

The three are division, [products](../../../src/generators/fraction/fraction-products/spec.ts)
and [scaling](../../../src/generators/fraction/fraction-scaling/spec.ts).
The other two are [product relations](../../../src/generators/fraction/fraction-product-relations/spec.ts)
and [scale relations](../../../src/generators/fraction/fraction-scale-relations/spec.ts).
All five already supply the same three properties. The restrictions
still come from each spec. For example, products would read as follows.

```ts
export const FractionProductsGeneratorSchema = {
    numberProfile: weightedNumberField(profiles, productNumberRestrictions('derivation'))
} as const;
```

Counts include imports, comments and blank lines. Each total counts the
helper once and excludes tests and unchanged dependencies. Four calls
shrink from three lines to one. Keeping those calls on three lines would
turn the seven-line saving into a one-line increase.

**What actually gets simpler?** Five specs would share one conversion
from profiles to resolver inputs and one way to assemble the field.
Division still needs all eight rules. If a sixth spec needed a different
weight property, a custom default or a subset of alternatives, I would
keep its assembly local.

### Why change the original proposal?

The [first idea](../spec-authoring-complexity.md#which-helpers-are-worth-sharing)
accepted the same triples as the resolver. That makes fewer assumptions
about profile names, but leaves this conversion in every spec.

```ts
const choices = divisionNumberProfiles.map(({labels, value, mass}) => [labels, value, mass] as const);
export const FractionDivisionRelationsGeneratorSchema = {
    numberProfile: weightedLabelSetField(choices, {restrictions}),
    withEquation: [[Area.Equation], hasLabel(Area.Equation)]
} as const;
```

Here is the complete alternative helper for comparison. Only one of the
two helpers would be needed.

```ts
import {selectWeightedLabelSetMap} from '../../lib/weighted-profiles.ts';
import type {LabelChoiceRestriction} from '../../types/schema.ts';

export function weightedLabelSetField<Labels extends readonly string[], Value>(
    mappings: readonly (readonly [Labels, Value, number])[],
    options: {readonly restrictions: readonly LabelChoiceRestriction[]}
) {
    const alternatives = mappings.map(([labels]) => labels);
    const resolver = selectWeightedLabelSetMap(mappings, options);
    return [[...new Set(alternatives.flat())], resolver, alternatives] as const;
}
```

## What the preview verifies

TypeScript compared both drafts with the five current specs in memory.
All 30 type comparisons passed. For each spec and each draft, the types
of the module's value exports, the schema and the configuration matched.

Matching and generation have yet to be tested. Before adopting a draft,
compare the ordered alternatives, weights, restrictions and resolver
metadata, then repeat the matching and seeded generation comparisons
against the current branch.
