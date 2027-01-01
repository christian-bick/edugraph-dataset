import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'identify-model-solid',
    generalLabels: [Area.ShapeNaming, Ability.VisualRecognition],
    compatibility: [requireTargetLabels('recognize-the-model-solid-and-its-bases', [Area.ShapeNaming, Scope.ThreeDimensional, Ability.VisualRecognition])]
};
export const IdentifyModelSolidViewSchema = {} as const;
export type IdentifyModelSolidViewConfig = ConfigFromSchema<typeof IdentifyModelSolidViewSchema>;
