import {Area, Scope} from 'edugraph-ts';
import {selectWeightedLabelSetMap} from '../../../lib/weighted-profiles.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';
import {targetLabelRule} from '../../compatibility-rules.ts';
import {quotientNumberProfiles} from './number-profiles.ts';
import {quotientRangeMappings} from './range-profile.ts';

const profiles = quotientNumberProfiles;
const roles = [Scope.IntegerDivisor, Scope.IntegerDividend, Scope.FractionDivisor,
    Scope.FractionQuotient, Scope.FractionNumbers, Scope.UnitFractions];
const operandRelations = [Scope.RelatedFractions, Scope.CommonDenominator, Scope.CommonNumerator, Scope.UnlikeDenominators];
const notation = profiles.filter(({value}) => value.relation === 'fraction-as-quotient').map(profile => profile.labels);
const resolver = selectWeightedLabelSetMap(profiles.map(profile => [profile.labels, profile.value, profile.mass] as const), {
    restrictions: [
        {whenAll: [Scope.FractionNumbers], whenNone: [Scope.FractionDivisor, Scope.UnitFractions], alternatives: notation},
        {whenAll: [Scope.NumbersWithoutZero], whenNone: [...roles, Area.Equation, Area.Multiplication], alternatives: notation},
        {whenAll: [Scope.FractionDivisor, Scope.UnitFractions], whenNone: [Area.Equation, Area.Multiplication],
            alternatives: profiles.filter(({value}) => value.relation === 'unit-divisor-basic').map(profile => profile.labels)},
        ...quotientRangeMappings.map(([label, upper]) => ({whenAll: [label],
            alternatives: profiles.filter(({value}) => value.upper === upper).map(profile => profile.labels)}))
    ]
});

export const spec: GeneratorSpec = {
    generatorId: 'fraction-quotient-model',
    generalLabels: [Area.Division, Scope.TwoOperands, Scope.SingleDigitDividend],
    compatibility: [
        targetLabelRule('fraction-quotient-assessed-operand-relations', operandRelations,
            selected => !operandRelations.some(selected)),
        targetLabelRule('fraction-quotient-authored-number-roles', [Scope.IntegerNumbers, ...roles],
            selected => !selected(Scope.IntegerNumbers) || roles.some(selected))
    ]
};

export const FractionQuotientModelGeneratorSchema = {
    numberProfile: [[...new Set(profiles.flatMap(profile => profile.labels))], resolver, profiles.map(profile => profile.labels)]
} as const;
export type FractionQuotientModelGeneratorConfig = ConfigFromSchema<typeof FractionQuotientModelGeneratorSchema>;
