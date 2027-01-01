import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const generalLabels = [Ability.ResultInterpretation, Ability.TextualArticulation];
export const spec: ViewSpec = {
    viewId: 'explain-test-errors',
    generalLabels,
    compatibility: [requireTargetLabels('explain-test-errors', [
        Area.HypothesisTest, Area.TypeOneError, Area.TypeTwoError, Area.TestPower, ...generalLabels
    ])]
};
export const ExplainTestErrorsViewSchema = {} as const;
export type ExplainTestErrorsViewConfig = ConfigFromSchema<typeof ExplainTestErrorsViewSchema>;
