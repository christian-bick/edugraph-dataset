import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const claims = [Ability.ConceptClassification, Ability.DeductiveReasoning];
export const spec: ViewSpec = {viewId: 'classify-vector-dependence', generalLabels: claims,
    compatibility: [requireTargetLabels('decide-vector-dependence-by-components', [Area.VectorComponents, Area.ScalarVectorMultiplication, Area.LinearIndependence, ...claims])]};
export const ClassifyVectorDependenceViewSchema = {} as const;
export type ClassifyVectorDependenceViewConfig = ConfigFromSchema<typeof ClassifyVectorDependenceViewSchema>;
