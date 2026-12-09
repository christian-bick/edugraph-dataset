import type {ConfigFromSchema} from '../../../../types/schema.ts';
import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'expectation-interpretation',
    generalLabels: [Ability.ResultInterpretation],
    compatibility: [requireTargetLabels('expectation-interpretation', [
        Area.ExpectedValue, Ability.ResultInterpretation
    ])]
};
export const ExpectationInterpretationViewSchema = {} as const;
export type ExpectationInterpretationViewConfig = ConfigFromSchema<typeof ExpectationInterpretationViewSchema>;
