import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const viewId = 'instantaneous-rate-calculation';
const presentation = [Scope.SymbolicAlgebraicRepresentation, Ability.ProcedureExecution, Ability.TextualReception];
export const spec: ViewSpec = {
    viewId,
    generalLabels: presentation,
    compatibility: [requireTargetLabels(viewId, [Area.Differentiation, Area.InstantaneousRateOfChange, ...presentation])]
};
export const InstantaneousRateCalculationViewSchema = {} as const;
export type InstantaneousRateCalculationViewConfig = ConfigFromSchema<typeof InstantaneousRateCalculationViewSchema>;
