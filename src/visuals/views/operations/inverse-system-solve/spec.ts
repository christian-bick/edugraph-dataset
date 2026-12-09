import {Ability, Area, Scope} from 'edugraph-ts';
import {hasLabel} from '../../../../lib/resolvers.ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const viewId = 'inverse-system-solve';
export const spec: ViewSpec = {
    viewId, generalLabels: [Area.MatrixNotation, Ability.ProcedureExecution],
    compatibility: [requireTargetLabels(viewId, [Area.MatrixSystemRepresentation, Area.SystemSolving, Area.MatrixInverse, Ability.ProcedureExecution])]
};
export const InverseSystemSolveViewSchema = {tool: [[Scope.DigitalAlgebraTool], hasLabel(Scope.DigitalAlgebraTool)]} as const;
export type InverseSystemSolveViewConfig = ConfigFromSchema<typeof InverseSystemSolveViewSchema>;
