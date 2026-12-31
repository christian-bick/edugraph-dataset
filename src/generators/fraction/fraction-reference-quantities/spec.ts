import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {FractionReferenceProfile} from '../../../types/fraction-reference-quantities.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const profiles = [
    [[Scope.ProperFractions, Scope.SingleFrameOfReference, Scope.NumbersSmaller20], 'one-whole'],
    [[Scope.ProperFractions, Scope.MultipleFramesOfReference, Scope.NumbersSmaller20], 'compare-whole-sizes'],
    [[Scope.ImproperFractions, Scope.NumbersSmaller100], 'across-wholes'],
    [[Area.ProportionalScaling, Scope.ProperFractions, Scope.NumbersSmaller20], 'compare-collections']
] as const satisfies readonly (readonly [readonly string[], FractionReferenceProfile])[];

const choices = profiles.map(([labels]) => labels);

export const spec: GeneratorSpec = {
    generatorId: 'fraction-reference-quantities',
    generalLabels: [Scope.EqualShares, Scope.NumbersWithoutNegatives, Scope.NumbersWithoutZero, Scope.Base10]
};

export const FractionReferenceQuantitiesGeneratorSchema = {
    profile: [[...new Set(choices.flat())], selectExactLabelSetMap(profiles), choices]
} as const;

export type FractionReferenceQuantitiesGeneratorConfig = ConfigFromSchema<typeof FractionReferenceQuantitiesGeneratorSchema>;
