import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const claims = [Ability.ConceptClassification, Ability.DeductiveReasoning];
export const spec: ViewSpec = {viewId: 'classify-affine-positions', generalLabels: claims,
    compatibility: [requireTargetLabels('classify-common-affine-point-sets', [Area.LinearSystemSolutionSet, ...claims])]};
export const ClassifyAffinePositionsViewSchema = {} as const;
export type ClassifyAffinePositionsViewConfig = ConfigFromSchema<typeof ClassifyAffinePositionsViewSchema>;
