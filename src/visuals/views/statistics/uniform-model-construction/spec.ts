import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'uniform-model-construction',
    generalLabels: [Ability.ProcedureExecution],
    compatibility: [requireTargetLabels('construct-a-uniform-model', [Area.DiscreteUniformDistribution, Area.SampleSpace, Ability.ProcedureExecution])]
};

export const UniformModelConstructionViewSchema = {} as const;
export type UniformModelConstructionViewConfig = ConfigFromSchema<typeof UniformModelConstructionViewSchema>;
