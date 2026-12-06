import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const taskLabels = [Scope.ProbabilityRepresentation, Ability.VisualArticulation];

export const spec: ViewSpec = {
    viewId: 'compound-sample-space',
    generalLabels: taskLabels,
    compatibility: [requireTargetLabels('represent-compound-sample-space', [
        Area.SampleSpace, Area.ExhaustiveEnumeration, ...taskLabels
    ])]
};

export const CompoundSampleSpaceViewSchema = {} as const;
export type CompoundSampleSpaceViewConfig = ConfigFromSchema<typeof CompoundSampleSpaceViewSchema>;
