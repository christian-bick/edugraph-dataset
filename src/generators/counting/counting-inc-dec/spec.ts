import {GeneratorSpec} from '../../../types/generator-spec.ts';
import {Area, Scope} from 'edugraph-ts';
import {ConfigFromSchema, withLabelChoices} from '../../../types/schema.ts';
import {createCanonicalNumericRange} from '../../../lib/canonical-numeric-range.ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import {countingStepLabels} from '../counting-step-labels.ts';

export const spec: GeneratorSpec = {
    generatorId: 'counting-inc-dec',
    generalLabels: countingStepLabels(1).filter(label => label !== Scope.NumbersWithoutZero)
};

const countingDirections = [
    Scope.SubtractiveCount,
    Scope.AdditiveCount,
    Area.Decrement,
    Area.Increment,
    Scope.Before,
    Scope.After
] as const;

const collectionDirections = [
    [Scope.SubtractiveCount, Area.Decrement, Scope.Before],
    [Scope.AdditiveCount, Area.Increment, Scope.After]
] as const;

const symbolicDirections = [
    [Area.Decrement, Scope.Before],
    [Area.Increment, Scope.After]
] as const;
const directionChoices = [...collectionDirections, ...symbolicDirections] as const;

// Collection counting and symbolic neighbors share the same arithmetic direction.
const resolveDirection = withLabelChoices(selectExactLabelSetMap([
    [collectionDirections[0], 'dec'],
    [collectionDirections[1], 'inc'],
    [symbolicDirections[0], 'dec'],
    [symbolicDirections[1], 'inc']
] as const), {
    kind: 'alternatives', relation: 'capability', alternatives: directionChoices,
    restrictions: [
        {whenNone: [Scope.NumbersSmaller1000000], alternatives: collectionDirections},
        {whenAll: [Scope.NumbersSmaller1000000], alternatives: symbolicDirections}
    ]
});

export const MAX_WHOLE_NUMBER_NEIGHBOR = 1_000_000;
const legacyUpperBounds = [
    [Scope.NumbersSmaller5, 5],
    [Scope.NumbersSmaller10, 10],
    [Scope.NumbersSmaller20, 20],
    [Scope.NumbersSmaller100, 100],
    [Scope.NumbersSmaller120, 120],
    [Scope.NumbersSmaller1000, 1000]
] as const;
const legacyRangeProfiles = legacyUpperBounds.map(([label, upper]) => [
    [label, Scope.NumbersWithoutZero], createCanonicalNumericRange(upper)
] as const);
const rangeProfiles = [
    ...legacyRangeProfiles,
    [[Scope.NumbersSmaller1000000, Scope.NumbersWithZero], createCanonicalNumericRange(MAX_WHOLE_NUMBER_NEIGHBOR)]
] as const;
const rangeChoices = rangeProfiles.map(([labels]) => labels);
const resolveRange = withLabelChoices(selectExactLabelSetMap(rangeProfiles), {
    kind: 'alternatives',
    alternatives: rangeChoices,
    restrictions: [{
        whenNone: [Scope.NumbersSmaller1000000],
        alternatives: legacyRangeProfiles.map(([labels]) => labels)
    }]
});

export const CountingIncDecGeneratorSchema = {
    range: [
        [...new Set(rangeChoices.flat())], resolveRange, rangeChoices
    ],
    direction: [
        countingDirections,
        resolveDirection,
        directionChoices
    ]
} as const;

export type CountingIncDecGeneratorConfig = ConfigFromSchema<typeof CountingIncDecGeneratorSchema>;
