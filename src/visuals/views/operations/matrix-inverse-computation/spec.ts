import {Ability, Area, Scope} from 'edugraph-ts';
import {hasLabel} from '../../../../lib/resolvers.ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const viewId = 'matrix-inverse-computation';
export const spec: ViewSpec = {
    viewId, generalLabels: [Area.MatrixNotation, Ability.ProcedureExecution],
    compatibility: [requireTargetLabels(viewId, [Area.MatrixInverse, Area.MatrixNotation, Ability.ProcedureExecution])]
};
export const MatrixInverseComputationViewSchema = {tool: [[Scope.DigitalAlgebraTool], hasLabel(Scope.DigitalAlgebraTool)]} as const;
export type MatrixInverseComputationViewConfig = ConfigFromSchema<typeof MatrixInverseComputationViewSchema>;
