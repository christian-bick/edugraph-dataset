import {Ability, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const storyTask = [Ability.TextualReception, Ability.ProcedureExecution];

export const spec: ViewSpec = {
    viewId: 'measurement-context-solution',
    generalLabels: [Scope.ArabicNumerals, Scope.Base10, ...storyTask],
    compatibility: [requireTargetLabels('measurement-context-solution', storyTask)]
};

export const MeasurementContextSolutionViewSchema = {} as const;
export type MeasurementContextSolutionViewConfig = ConfigFromSchema<typeof MeasurementContextSolutionViewSchema>;
