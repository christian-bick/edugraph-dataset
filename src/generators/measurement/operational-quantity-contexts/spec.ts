import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import {withLabelChoices, type ConfigFromSchema} from '../../../types/schema.ts';

const profiles = [
    [[], 'boarding-count'],
    [[Area.RatioAntecedentInterpretation, Area.RatioConsequentInterpretation,
        Scope.ProperFractions, Scope.NumbersWithoutNegatives, Scope.NumbersWithoutZero], 'seat-occupancy'],
    [[Area.UnitDimensionality], 'standing-density']
] as const;
const choices = profiles.map(([labels]) => labels);
const supported = choices.flat();
const resolveProfile = withLabelChoices(selectExactLabelSetMap(profiles), {
    kind: 'alternatives', alternatives: choices,
    restrictions: [{whenNone: supported, alternatives: [[]]}]
});

export const OperationalQuantityContextsGeneratorSchema = {
    measure: [supported, resolveProfile, choices]
} as const;
export type OperationalQuantityContextsGeneratorConfig = ConfigFromSchema<typeof OperationalQuantityContextsGeneratorSchema>;

export const spec: GeneratorSpec = {
    generatorId: 'operational-quantity-contexts',
    generalLabels: [Area.OperationalQuantityDefinition]
};
