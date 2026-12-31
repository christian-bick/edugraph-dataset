import {Ability, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const taskAbilities = [Ability.ResultInterpretation, Ability.TextualArticulation];

export const spec: ViewSpec = {
    viewId: 'rational-operation-context-interpretation',
    generalLabels: [...taskAbilities, Scope.ArabicNumerals, Scope.Base10],
    compatibility: [requireTargetLabels('describe-and-interpret-rational-result', taskAbilities)]
};

export const RationalOperationContextInterpretationViewSchema = {} as const;
export type RationalOperationContextInterpretationViewConfig = ConfigFromSchema<
    typeof RationalOperationContextInterpretationViewSchema
>;
