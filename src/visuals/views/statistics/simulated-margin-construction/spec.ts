import {Ability, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'simulated-margin-construction',
    generalLabels: [Scope.SimulationEvidence, Ability.ProcedureExecution],
    compatibility: [
        requireTargetLabels('simulated-margin-construction', [Scope.SimulationEvidence, Ability.ProcedureExecution])
    ]
};
export const SimulatedMarginConstructionViewSchema = {} as const;
export type SimulatedMarginConstructionViewConfig = ConfigFromSchema<typeof SimulatedMarginConstructionViewSchema>;
