import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const viewId = 'classify-solid-properties';
export const spec: ViewSpec = {
    viewId,
    generalLabels: [Ability.ConceptClassification],
    compatibility: [requireTargetLabels(viewId, [Area.ShapeClassification, Scope.ShapeAttributes, Scope.ThreeDimensional, Ability.ConceptClassification])]
};
export const ClassifySolidPropertiesViewSchema = {} as const;
export type ClassifySolidPropertiesViewConfig = ConfigFromSchema<typeof ClassifySolidPropertiesViewSchema>;
