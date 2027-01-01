import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const claims = [Ability.ProcedureExecution, Ability.ResultInterpretation];
export const spec: ViewSpec = {viewId: 'contextual-quadratic-spread', generalLabels: claims,
    compatibility: [requireTargetLabels('calculate-observed-quadratic-spread', [Area.DataVariance, Area.DataStandardDeviation, ...claims])]};
export const ContextualQuadraticSpreadViewSchema = {} as const;
export type ContextualQuadraticSpreadViewConfig = ConfigFromSchema<typeof ContextualQuadraticSpreadViewSchema>;
