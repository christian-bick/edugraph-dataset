import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import {type ConfigFromSchema, withLabelChoices} from '../../../types/schema.ts';

const profiles = [
    [[], 'paired-dependence'],
    [[Area.DirectProportionalDependence, Area.ProportionalScaling], 'scaling']
] as const;
const choices = profiles.map(([labels]) => labels);

export const spec: GeneratorSpec = {
    generatorId: 'everyday-quantity-rules',
    generalLabels: [
        Area.NumericFunction, Area.IndependentVariable, Area.DependentVariable,
        Scope.IntegerNumbers, Scope.NumbersWithoutNegatives, Scope.NumbersWithoutZero, Scope.NumbersSmaller100, Scope.Base10
    ]
};

export const EverydayQuantityRulesGeneratorSchema = {
    profile: [[Area.DirectProportionalDependence, Area.ProportionalScaling],
        withLabelChoices(selectExactLabelSetMap(profiles), {
            kind: 'alternatives',
            alternatives: choices,
            restrictions: [{whenNone: [Area.ProportionalScaling], alternatives: [[]]}]
        }), choices]
} as const;
export type EverydayQuantityRulesGeneratorConfig = ConfigFromSchema<typeof EverydayQuantityRulesGeneratorSchema>;
