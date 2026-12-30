import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

export const spec: GeneratorSpec = {
    generatorId: 'decimal-power-ten-scaling',
    generalLabels: [
        Area.PatternRecognition,
        Area.PlaceValue,
        Area.ProportionalScaling,
        Area.Exponentiation,
        Scope.PowersOf10,
        Scope.IntegerExponent,
        Scope.NumbersWithoutNegatives,
        Scope.Base10,
        Scope.DecimalNumbers,
        Scope.NumbersWithZero,
        Scope.NumbersSmaller100,
        Scope.TwoOperands
    ]
};

// Each series displays the input divided by 1, 10 and 100.
const operations = [
    [[Area.Multiplication], 'multiplication'],
    [[Area.Division, Scope.DecimalDividend, Scope.IntegerDivisor, Scope.SingleDigitDivisor,
        Scope.TwoDigitDivisor, Scope.ThreeDigitDivisor], 'division']
] as const;
export const DecimalPowerTenScalingGeneratorSchema = {
    operation: [operations.flatMap<string>(([labels]) => labels), selectExactLabelSetMap(operations),
        operations.map(([labels]) => labels)]
} as const;

export type DecimalPowerTenScalingGeneratorConfig = ConfigFromSchema<
    typeof DecimalPowerTenScalingGeneratorSchema
>;
