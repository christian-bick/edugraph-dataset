import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'rational-directed-sum-explanation',
    generalLabels: [Scope.Numberline, Scope.SingleFrameOfReference, Ability.ProcedureUnderstanding],
    compatibility: [requireTargetLabels('directed-sum-explanation', [Area.Addition, Area.AbsoluteNumberMagnitude, Scope.Numberline])]
};

export const RationalDirectedSumExplanationViewSchema = {} as const;
export type RationalDirectedSumExplanationViewConfig = ConfigFromSchema<typeof RationalDirectedSumExplanationViewSchema>;
