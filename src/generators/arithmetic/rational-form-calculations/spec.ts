import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const forms = [[Area.DecimalEquivalence, 'decimal'], [Area.PercentageEquivalence, 'percentage']] as const;

export const RationalFormCalculationsGeneratorSchema = {
    form: [forms.map(([label]) => label), selectExactLabelMap(forms), forms.map(([label]) => [label])]
} as const;

export type RationalFormCalculationsGeneratorConfig = ConfigFromSchema<typeof RationalFormCalculationsGeneratorSchema>;

export const spec: GeneratorSpec = {
    generatorId: 'rational-form-calculations',
    generalLabels: [Area.ArithmeticEvaluation, Scope.RationalNumbers, Scope.MultiStep, Scope.ThreeOperands,
        Scope.NumbersWithoutNegatives, Scope.NumbersWithoutZero, Scope.NumbersSmaller100]
};
