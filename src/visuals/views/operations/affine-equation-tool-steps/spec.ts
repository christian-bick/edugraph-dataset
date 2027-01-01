import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'affine-equation-tool-steps',
    generalLabels: [Scope.DigitalAlgebraTool, Scope.SymbolicAlgebraicRepresentation, Ability.ProcedureExecution],
    compatibility: [
        requireTargetLabels('complete-a-digital-algebra-step', [
            Area.AffineExpressionDependence, Area.ConstraintTransformationLogic, Area.EquationSolving,
            Scope.DigitalAlgebraTool, Scope.SymbolicAlgebraicRepresentation, Ability.ProcedureExecution
        ]),
        {
            id: 'digital-algebra-unique-solution-profile',
            dependencies: [Area.EquationSolving, Area.ConstraintTransformationLogic, Area.SolutionSet].map(label => ({scope: 'generator', label})),
            predicate: labels => labels.exact('generator', Area.EquationSolving)
                && labels.exact('generator', Area.ConstraintTransformationLogic) && !labels.exact('generator', Area.SolutionSet)
        }
    ]
};
export const AffineEquationToolStepsViewSchema = {} as const;
export type AffineEquationToolStepsViewConfig = ConfigFromSchema<typeof AffineEquationToolStepsViewSchema>;
