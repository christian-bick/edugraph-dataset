import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const generalLabels = [Ability.ResultInterpretation];
export const spec: ViewSpec = {
    viewId: 'interpret-test-decision',
    generalLabels,
    compatibility: [requireTargetLabels('interpret-test-decision', [
        Area.HypothesisTest, Area.StatisticalHypotheses, Area.SignificanceLevel, Area.PValue, ...generalLabels
    ])]
};
export const InterpretTestDecisionViewSchema = {} as const;
export type InterpretTestDecisionViewConfig = ConfigFromSchema<typeof InterpretTestDecisionViewSchema>;
