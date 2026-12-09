import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'complex-conjugate-calculation',
    generalLabels: [Ability.ProcedureExecution],
    compatibility: [requireTargetLabels('complex-conjugate-calculation', [
        Area.ComplexConjugation, Scope.ComplexNumbers, Ability.ProcedureExecution
    ])]
};
export const ComplexConjugateCalculationViewSchema = {} as const;
export type ComplexConjugateCalculationViewConfig = ConfigFromSchema<typeof ComplexConjugateCalculationViewSchema>;
