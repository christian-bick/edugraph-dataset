import {Ability, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const abilities = [Ability.ResultInterpretation, Ability.PlausibilityEvaluation];
export const spec: ViewSpec = {
    viewId: 'measure-outcome-judgment',
    generalLabels: abilities,
    compatibility: [requireTargetLabels('judge-recorded-measurement-outcome', [Scope.ProvidedMeasurement, ...abilities])]
};

export const MeasureOutcomeJudgmentViewSchema = {} as const;
export type MeasureOutcomeJudgmentViewConfig = ConfigFromSchema<typeof MeasureOutcomeJudgmentViewSchema>;
