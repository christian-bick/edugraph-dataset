import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'empirical-model-construction',
    generalLabels: [Ability.ProcedureExecution],
    compatibility: [requireTargetLabels('construct-an-empirical-model', [Area.ProbabilityModel, Area.RelativeFrequency, Ability.ProcedureExecution])]
};

export const EmpiricalModelConstructionViewSchema = {} as const;
export type EmpiricalModelConstructionViewConfig = ConfigFromSchema<typeof EmpiricalModelConstructionViewSchema>;
