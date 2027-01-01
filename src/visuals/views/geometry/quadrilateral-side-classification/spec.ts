import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const viewId = 'quadrilateral-side-classification';
const abilities = [Ability.ConceptClassification, Ability.VisualRecognition, Ability.TextualArticulation];
export const spec: ViewSpec = {
    viewId,
    generalLabels: abilities,
    compatibility: [requireTargetLabels(viewId, [Area.ShapeClassification, Scope.ShapeAttributes, ...abilities])]
};
export const QuadrilateralSideClassificationViewSchema = {} as const;
export type QuadrilateralSideClassificationViewConfig = ConfigFromSchema<typeof QuadrilateralSideClassificationViewSchema>;
