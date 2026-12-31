import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const arities = [[Scope.ThreeOperands, 'three'], [Scope.FourOperands, 'four']] as const;

export const RationalToolCalculationsGeneratorSchema = {
    arity: [arities.map(([label]) => label), selectExactLabelMap(arities), arities.map(([label]) => [label])]
} as const;

export type RationalToolCalculationsGeneratorConfig = ConfigFromSchema<typeof RationalToolCalculationsGeneratorSchema>;

export const spec: GeneratorSpec = {
    generatorId: 'rational-tool-calculations',
    generalLabels: [Area.ArithmeticEvaluation, Scope.RationalNumbers, Scope.Base10, Scope.MultiStep,
        Scope.NumbersWithNegatives, Scope.NumbersWithZero, Scope.NumbersSmaller5]
};
