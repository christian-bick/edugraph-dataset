import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const viewId = 'context-function-calculation-steps';
export const spec: ViewSpec = {
    viewId,
    generalLabels: [Scope.VerbalAlgebraicRepresentation, Ability.ProcedureDerivation],
    compatibility: [requireTargetLabels(viewId, [Area.NumericFunction, Scope.VerbalAlgebraicRepresentation, Ability.ProcedureDerivation])]
};
export const ContextFunctionCalculationStepsViewSchema = {} as const;
export type ContextFunctionCalculationStepsViewConfig = ConfigFromSchema<typeof ContextFunctionCalculationStepsViewSchema>;
