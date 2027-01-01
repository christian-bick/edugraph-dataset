import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import {selectBinomialCountFocus} from '../binomial-count-view-profiles.ts';

const claims = [Ability.ProcedureApplicability, Ability.TextualArticulation];
export const spec: ViewSpec = {
    viewId: 'normal-approximation-conditions',
    generalLabels: claims,
    compatibility: [requireTargetLabels('normal-approximation-conditions', [Area.BinomialDistribution, ...claims]),
        selectBinomialCountFocus(['normal'])]
};
export const NormalApproximationConditionsViewSchema = {} as const;
export type NormalApproximationConditionsViewConfig = ConfigFromSchema<typeof NormalApproximationConditionsViewSchema>;
