import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {viewId: 'function-transformation-parameter',
    generalLabels: [Scope.GraphicalAlgebraicRepresentation, Ability.ProcedureInversion],
    compatibility: [requireTargetLabels('function-transformation-parameter-task', [Area.FunctionTransformation, Ability.ProcedureInversion])]};
export const FunctionTransformationParameterViewSchema = {} as const;
export type FunctionTransformationParameterViewConfig = ConfigFromSchema<typeof FunctionTransformationParameterViewSchema>;
