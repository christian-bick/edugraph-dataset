import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const viewId = 'affine-context-prediction';
const taskLabels = [Scope.SymbolicAlgebraicRepresentation,
    Ability.ProcedureExecution, Ability.ResultInterpretation, Ability.TextualReception];
export const spec: ViewSpec = {
    viewId,
    generalLabels: taskLabels,
    compatibility: [
        requireTargetLabels(viewId, [Area.AffineExpressionDependence, Area.NumericSubstitution, ...taskLabels]),
        {id: 'attained-affine-output',
            dependencies: [{scope: 'generator', label: Area.NumericSubstitution}],
            predicate: context => context.exact('generator', Area.NumericSubstitution)}
    ]
};
export const AffineContextPredictionViewSchema = {} as const;
export type AffineContextPredictionViewConfig = ConfigFromSchema<typeof AffineContextPredictionViewSchema>;
