import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const viewId = 'affine-context-inversion';
const taskLabels = [Scope.SymbolicAlgebraicRepresentation,
    Ability.ProcedureInversion, Ability.ResultInterpretation, Ability.TextualReception];
export const spec: ViewSpec = {
    viewId,
    generalLabels: taskLabels,
    compatibility: [
        requireTargetLabels(viewId, [Area.AffineExpressionDependence, Area.EquationSolving, ...taskLabels]),
        {id: 'unique-affine-preimage',
            dependencies: [{scope: 'generator', label: Area.EquationSolving}],
            predicate: context => context.exact('generator', Area.EquationSolving)}
    ]
};
export const AffineContextInversionViewSchema = {} as const;
export type AffineContextInversionViewConfig = ConfigFromSchema<typeof AffineContextInversionViewSchema>;
