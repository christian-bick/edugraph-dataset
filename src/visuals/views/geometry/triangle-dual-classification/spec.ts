import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const viewId = 'triangle-dual-classification';
const abilities = [Ability.ConceptClassification, Ability.TextualArticulation];
export const spec: ViewSpec = {
    viewId,
    generalLabels: abilities,
    compatibility: [requireTargetLabels(viewId, [Area.Triangle, Area.ShapeClassification, Scope.ShapeAttributes, ...abilities])]
};
export const TriangleDualClassificationViewSchema = {} as const;
export type TriangleDualClassificationViewConfig = ConfigFromSchema<typeof TriangleDualClassificationViewSchema>;
