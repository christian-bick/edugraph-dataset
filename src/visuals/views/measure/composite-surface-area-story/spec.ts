import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';
import {compositePrismSurfaceEvidence} from '../right-prism-measure-policy.ts';

const abilities = [Ability.VisualDecomposition, Ability.ProcedureExecution, Ability.TextualReception];

export const spec: ViewSpec = {
    viewId: 'composite-surface-area-story',
    generalLabels: abilities,
    compatibility: [
        requireTargetLabels('exterior-prism-surface-area-request', [
            Area.SurfaceAreaCalculation, Area.ShapeDecomposition, Area.Addition, ...abilities
        ]),
        compositePrismSurfaceEvidence
    ]
};

export const CompositeSurfaceAreaStoryViewSchema = {} as const;
export type CompositeSurfaceAreaStoryViewConfig = ConfigFromSchema<typeof CompositeSurfaceAreaStoryViewSchema>;
