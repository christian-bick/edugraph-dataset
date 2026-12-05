import {Area, Scope} from 'edugraph-ts';
import {hasLabel} from '../../../lib/resolvers.ts';
import {selectWeightedLabelSetMap} from '../../../lib/weighted-profiles.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';
import {divisionNumberProfiles} from './number-profiles.ts';

export const spec: GeneratorSpec = {
    generatorId: 'fraction-division-relations',
    generalLabels: [Area.Division, Scope.NumbersWithoutNegatives, Scope.TwoOperands]
};

const profiles = divisionNumberProfiles;
const choices = profiles.map(({labels, value, mass}) => [labels, value, mass] as const);
const resolver = selectWeightedLabelSetMap(choices, {restrictions: [
    {whenNone: [Area.Multiplication], alternatives: profiles.filter(p => !p.value.withMultiplication).map(p => p.labels)},
    {whenAll: [Area.Multiplication], alternatives: profiles.filter(p => p.value.withMultiplication).map(p => p.labels)},
    {whenAll: [Scope.ProperFractions], alternatives: profiles.filter(p => p.value.operandProfile.endsWith('-proper')).map(p => p.labels)},
    {whenAll: [Scope.ImproperFractions], whenNone: [Scope.ProperFractions],
        alternatives: profiles.filter(p => p.value.operandProfile.endsWith('-improper')).map(p => p.labels)},
    // The common-part tick is always unit-sized. It cannot supply the unit operand of a unit-division target.
    {whenAll: [Scope.UnitFractions], whenNone: [Scope.ProperFractions, Scope.ImproperFractions], alternatives: []},
    // Fixed denominations and the common tick scale never establish a relation between two original operands.
    {whenAll: [Scope.CommonDenominator], alternatives: profiles.filter(p => p.commonDenominator).map(p => p.labels)},
    {whenAll: [Scope.RelatedFractions], alternatives: profiles.filter(p => p.commonDenominator || p.labels.includes(Scope.CommonNumerator)).map(p => p.labels)},
    {whenAll: [Scope.IntegerNumbers], whenNone: [Scope.FractionNumbers], relation: 'capability', alternatives: []}
]});
export const FractionDivisionRelationsGeneratorSchema = {
    numberProfile: [[...new Set(profiles.flatMap(p => p.labels))], resolver, profiles.map(p => p.labels)],
    withEquation: [[Area.Equation], hasLabel(Area.Equation)]
} as const;
export type FractionDivisionRelationsGeneratorConfig = ConfigFromSchema<typeof FractionDivisionRelationsGeneratorSchema>;
