import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const abilities = [Ability.SpatialInterpretation, Ability.TextualArticulation];

export const spec: ViewSpec = {
    viewId: 'shape-describe-pattern-motion',
    generalLabels: [Scope.VisualGeometry, ...abilities],
    compatibility: [requireTargetLabels('describe-a-motion-in-an-ornament', [Area.PatternRecognition, ...abilities])]
};

export const ShapeDescribePatternMotionViewSchema = {} as const;
export type ShapeDescribePatternMotionViewConfig = ConfigFromSchema<typeof ShapeDescribePatternMotionViewSchema>;
