import {Area, Scope} from 'edugraph-ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';
import {selectWeightedLabelSetMap} from '../../../lib/weighted-profiles.ts';
import {decimalDivisionProfiles} from './profiles.ts';

export const spec: GeneratorSpec = {
    generatorId: 'decimal-division-model',
    generalLabels: [
        Area.Division,
        Scope.DecimalDividend,
        Scope.DecimalDivisor,
        Area.PlaceValue,
        Scope.HundredthDecimals,
        Scope.Base10,
        Scope.NumbersWithoutNegatives,
        Scope.TwoOperands,
        Scope.NumbersWithZero
    ]
};

export const DecimalDivisionModelGeneratorSchema = {
    groupingProfile: [[...new Set(decimalDivisionProfiles.flatMap(({labels}) => labels))],
        selectWeightedLabelSetMap(decimalDivisionProfiles.map(({labels, value, weight}) => [labels, value, weight] as const)),
        decimalDivisionProfiles.map(({labels}) => labels)]
} as const;

export type DecimalDivisionModelGeneratorConfig = ConfigFromSchema<
    typeof DecimalDivisionModelGeneratorSchema
>;
