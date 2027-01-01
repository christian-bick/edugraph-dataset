import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const viewId = 'reciprocal-log-primitive';
const presentation = [Ability.ProcedureExecution, Scope.SymbolicAlgebraicRepresentation];

export const spec: ViewSpec = {
    viewId,
    generalLabels: presentation,
    compatibility: [requireTargetLabels(viewId, [Area.Antidifferentiation, Area.DefiniteIntegral, Area.LogarithmicDerivativeIdentity, ...presentation])]
};
export const ReciprocalLogPrimitiveViewSchema = {} as const;
export type ReciprocalLogPrimitiveViewConfig = ConfigFromSchema<typeof ReciprocalLogPrimitiveViewSchema>;
