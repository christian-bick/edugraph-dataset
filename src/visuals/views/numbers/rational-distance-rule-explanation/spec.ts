import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'rational-distance-rule-explanation',
    generalLabels: [Scope.Numberline, Ability.ProcedureUnderstanding],
    compatibility: [requireTargetLabels('explain-absolute-difference', [
        Area.DistanceCalculation, Area.AbsoluteNumberMagnitude, Area.Subtraction, Ability.ProcedureUnderstanding
    ])]
};

export const RationalDistanceRuleExplanationViewSchema = {} as const;
export type RationalDistanceRuleExplanationViewConfig = ConfigFromSchema<typeof RationalDistanceRuleExplanationViewSchema>;
