import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'scientific-calculator-interpretation',
    generalLabels: [Scope.ScientificExponentNotation, Scope.Base10, Scope.TwoOperands, Scope.NumericalCalculator, Ability.Interpretation],
    compatibility: [
        requireTargetLabels('scientific-calculator-interpretation-request', [Area.Exponentiation]),
        {
            id: 'scientific-calculator-interpretation-support',
            dependencies: [{scope: 'generator', label: Area.Exponentiation}],
            predicate: context => context.exact('generator', Area.Exponentiation)
        }
    ]
};
export const ScientificCalculatorInterpretationViewSchema = {} as const;
export type ScientificCalculatorInterpretationViewConfig = ConfigFromSchema<typeof ScientificCalculatorInterpretationViewSchema>;
