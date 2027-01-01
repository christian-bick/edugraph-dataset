import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'equation-method-choice',
    generalLabels: [Ability.ProcedureApplicability, Ability.TextualArticulation],
    compatibility: [requireTargetLabels('choose-an-exact-linear-equation-method', [
        Area.AffineExpressionDependence, Area.EquationSolving, Scope.SingleVariable, Ability.ProcedureApplicability, Ability.TextualArticulation
    ])]
};
export const EquationMethodChoiceViewSchema = {} as const;
export type EquationMethodChoiceViewConfig = ConfigFromSchema<typeof EquationMethodChoiceViewSchema>;
