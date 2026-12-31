import {Area, Scope} from 'edugraph-ts';
import {selectWeightedLabelSetMap} from '../../../lib/weighted-profiles.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';
import {transitProfiles} from './domain.ts';

const choices = transitProfiles.map(({labels}) => labels);
const resolveProfile = selectWeightedLabelSetMap(
    transitProfiles.map(({labels, rows}, index) => [labels, index, rows.length] as const), {
        restrictions: [{
            whenNone: [Area.RatioAntecedentInterpretation, Area.RatioConsequentInterpretation, Area.UnitDimensionality],
            alternatives: transitProfiles.filter(group => group.kind === 'boarding-count').map(group => group.labels)
        }]
    });

export const OperationalQuantityContextsGeneratorSchema = {
    measure: [[...new Set(choices.flat())], resolveProfile, choices]
} as const;
export type OperationalQuantityContextsGeneratorConfig = ConfigFromSchema<typeof OperationalQuantityContextsGeneratorSchema>;

export const spec: GeneratorSpec = {
    generatorId: 'operational-quantity-contexts',
    generalLabels: [Area.OperationalQuantityDefinition, Scope.IntegerNumbers, Scope.ArabicNumerals, Scope.Base10,
        Scope.NumbersWithoutNegatives, Scope.NumbersWithoutZero, Scope.TwoOperands]
};
