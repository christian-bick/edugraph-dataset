import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import {selectBinomialCountFocus} from '../binomial-count-view-profiles.ts';

const claims = [Ability.ProcedureApplicability];
export const spec: ViewSpec = {
    viewId: 'binomial-model-choice',
    generalLabels: claims,
    compatibility: [requireTargetLabels('binomial-model-choice', [Area.BinomialDistribution, ...claims]),
        selectBinomialCountFocus(['model'])]
};
export const BinomialModelChoiceViewSchema = {} as const;
export type BinomialModelChoiceViewConfig = ConfigFromSchema<typeof BinomialModelChoiceViewSchema>;
