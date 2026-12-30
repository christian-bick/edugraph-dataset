import {Area, Scope} from 'edugraph-ts';
import {selectWeightedLabelSetMap} from '../../../lib/weighted-profiles.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';
import {unitSharingChoices, unitSharingCompatibility} from '../fraction-unit-sharing-profiles.ts';

const profiles = unitSharingChoices.sharing;

export const spec: GeneratorSpec = {generatorId: 'fraction-unit-sharing-relations',
    generalLabels: [Area.Division, Scope.FractionDividend, Scope.IntegerDivisor, Scope.SingleDigitDivisor,
        Scope.NumbersWithoutNegatives, Scope.NumbersWithoutZero, Scope.TwoOperands], compatibility: unitSharingCompatibility};
export const FractionUnitSharingRelationsGeneratorSchema = {
    numberProfile: [[...new Set(profiles.flatMap(profile => profile.labels))],
        selectWeightedLabelSetMap(profiles.map(profile => [profile.labels, profile.value, profile.mass] as const), {
            restrictions: [{whenAll: [Scope.UnitFractions], whenNone: [Area.Multiplication, Area.Equation],
                alternatives: profiles.filter(profile => profile.value.relation === 'unit-dividend-basic').map(profile => profile.labels)}]
        }), profiles.map(profile => profile.labels)]
} as const;
export type FractionUnitSharingRelationsGeneratorConfig = ConfigFromSchema<typeof FractionUnitSharingRelationsGeneratorSchema>;
