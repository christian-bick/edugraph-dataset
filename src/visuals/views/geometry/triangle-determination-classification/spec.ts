import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'triangle-determination-classification',
    generalLabels: [Scope.ProvidedMeasurement, Ability.ConceptClassification],
    compatibility: [requireTargetLabels('classify-triangle-solution-count',
        [Area.Triangle, Area.CongruenceRelation, Area.SolutionSet, Scope.ProvidedMeasurement, Ability.ConceptClassification])]
};

export const TriangleDeterminationClassificationViewSchema = {} as const;
export type TriangleDeterminationClassificationViewConfig = ConfigFromSchema<typeof TriangleDeterminationClassificationViewSchema>;
