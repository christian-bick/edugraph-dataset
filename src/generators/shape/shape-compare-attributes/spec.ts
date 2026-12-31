import {Area, Scope} from 'edugraph-ts';
import {canonicalRangeProfiles, resolveCanonicalRangeFromLabels} from '../../../lib/canonical-range-labels.ts';
import {selectExactLabelMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import {type ConfigFromSchema, exactResolver, withLabelChoices} from '../../../types/schema.ts';
import {generatorLabelRule} from '../../compatibility-rules.ts';
import {isComparisonRange, permitsComparison} from './numeric-domain.ts';

export const comparisonShapes = [
    [Area.Triangle, 'triangle'], [Area.Square, 'square'], [Area.Rectangle, 'rectangle'],
    [Area.Hexagon, 'hexagon'], [Area.Circle, 'circle'], [Area.Cube, 'cube'],
    [Area.Cone, 'cone'], [Area.Cylinder, 'cylinder'], [Area.Sphere, 'sphere']
] as const;
const shapeLabels = comparisonShapes.map(([label]) => label);
const shapeValue = selectExactLabelMap(comparisonShapes);
const rangeChoices = canonicalRangeProfiles.filter(({range}) => isComparisonRange(range)).map(({labels}) => labels);
const rangeLabels = rangeChoices.flat();
const comparisonLabels = [...shapeLabels, ...rangeLabels];

const resolveShape = withLabelChoices(exactResolver((labels: string[]) => {
    if (shapeLabels.filter(label => labels.includes(label)).length !== 1) return undefined;
    const shape = shapeValue(labels);
    return permitsComparison(shape, resolveCanonicalRangeFromLabels(labels)) ? shape : undefined;
}), {kind: 'alternatives', alternatives: shapeLabels.map(label => [label]), contextLabels: rangeLabels, resolvedContext: true});

const resolveRange = withLabelChoices(exactResolver((labels: string[]) => {
    const range = resolveCanonicalRangeFromLabels(labels);
    return range && isComparisonRange(range) && permitsComparison(shapeValue(labels), range) ? range : undefined;
}), {kind: 'alternatives', alternatives: rangeChoices, contextLabels: shapeLabels, resolvedContext: true});

export const spec: GeneratorSpec = {
    generatorId: 'shape-compare-attributes',
    compatibility: [generatorLabelRule('shape-comparison-range', comparisonLabels, selected =>
        resolveRange(comparisonLabels.filter(selected)) !== undefined)],
    generalLabels: [
        Area.NumericInequality,
        Scope.ShapeAttributes,
        Scope.IntegerNumbers,
        Scope.Base10,
        Scope.NumbersWithoutNegatives
    ]
};

export const ShapeCompareAttributesGeneratorSchema = {
    shape: [shapeLabels, resolveShape, shapeLabels.map(label => [label])],
    range: [rangeLabels, resolveRange, rangeChoices]
} as const;

export type ShapeCompareAttributesGeneratorConfig = ConfigFromSchema<typeof ShapeCompareAttributesGeneratorSchema>;
