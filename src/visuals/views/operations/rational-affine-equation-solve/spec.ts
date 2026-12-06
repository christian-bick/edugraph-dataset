import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'rational-affine-equation-solve',
    generalLabels: [Ability.ProcedureExecution],
    compatibility: [
        requireTargetLabels('rational-affine-equation-solve-task', [Area.AffineExpressionDependence, Area.EquationSolving, Scope.RationalNumbers]),
        {
            id: 'rational-affine-equation-solve-profile',
            dependencies: [{scope: 'generator', label: Scope.RationalNumbers}],
            predicate: labels => labels.exact('generator', Scope.RationalNumbers)
        }
    ]
};
export const RationalAffineEquationSolveViewSchema = {} as const;
export type RationalAffineEquationSolveViewConfig = ConfigFromSchema<typeof RationalAffineEquationSolveViewSchema>;
