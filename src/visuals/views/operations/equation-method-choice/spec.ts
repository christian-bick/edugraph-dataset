import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const families = [Area.AffineExpressionDependence, Area.QuadraticExpressionDependence];

export const spec: ViewSpec = {
    viewId: 'equation-method-choice',
    generalLabels: [Ability.ProcedureApplicability, Ability.TextualArticulation],
    compatibility: [
        requireTargetLabels('choose-an-exact-equation-method', [
            Area.EquationSolving, Scope.SingleVariable, Ability.ProcedureApplicability, Ability.TextualArticulation
        ]),
        {
            id: 'equation-comparison-family',
            dependencies: families.flatMap(label => [{scope: 'target' as const, label}, {scope: 'generator' as const, label}]),
            predicate: labels => families.some(label => labels.has('target', label) && labels.exact('generator', label))
        }
    ]
};
export const EquationMethodChoiceViewSchema = {} as const;
export type EquationMethodChoiceViewConfig = ConfigFromSchema<typeof EquationMethodChoiceViewSchema>;
