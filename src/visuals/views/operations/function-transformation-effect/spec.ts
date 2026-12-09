import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {viewId: 'function-transformation-effect',
    generalLabels: [Scope.GraphicalAlgebraicRepresentation, Scope.SymbolicAlgebraicRepresentation, Ability.Interpretation],
    compatibility: [requireTargetLabels('function-transformation-effect-task', [Area.FunctionTransformation, Ability.Interpretation])]};
export const FunctionTransformationEffectViewSchema = {} as const;
export type FunctionTransformationEffectViewConfig = ConfigFromSchema<typeof FunctionTransformationEffectViewSchema>;
