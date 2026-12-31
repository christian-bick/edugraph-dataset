import {Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../lib/target-policies.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

export const RationalEstimateCalculationsGeneratorSchema = {} as const;
export type RationalEstimateCalculationsGeneratorConfig = ConfigFromSchema<typeof RationalEstimateCalculationsGeneratorSchema>;

export const spec: GeneratorSpec = {
    generatorId: 'rational-estimate-calculations',
    generalLabels: [Area.ArithmeticEvaluation, Area.NumericApproximation, Scope.RationalNumbers, Scope.Base10, Scope.MultiStep,
        Scope.ThreeOperands, Scope.NumbersWithNegatives, Scope.NumbersWithoutZero, Scope.NumbersSmaller10],
    compatibility: [requireTargetLabels('rational-multistep-estimation', [Scope.MultiStep, Area.NumericApproximation])]
};
