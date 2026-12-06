import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'compound-simulation-design',
    generalLabels: [Ability.ProcedureComposition],
    compatibility: [requireTargetLabels('design-compound-simulation', [Area.ProbabilityModel, Area.SamplingSimulation, Ability.ProcedureComposition])]
};

export const CompoundSimulationDesignViewSchema = {} as const;
export type CompoundSimulationDesignViewConfig = ConfigFromSchema<typeof CompoundSimulationDesignViewSchema>;
