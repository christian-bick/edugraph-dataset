import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'shape-identify-pattern-motion',
    generalLabels: [Scope.VisualGeometry, Ability.VisualRecognition],
    compatibility: [requireTargetLabels('identify-a-motion-in-an-ornament', [Area.PatternRecognition, Ability.VisualRecognition])]
};

export const ShapeIdentifyPatternMotionViewSchema = {} as const;
export type ShapeIdentifyPatternMotionViewConfig = ConfigFromSchema<typeof ShapeIdentifyPatternMotionViewSchema>;
