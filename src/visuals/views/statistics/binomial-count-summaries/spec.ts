import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import {selectBinomialCountFocus} from '../binomial-count-view-profiles.ts';

const claims = [Ability.ProcedureExecution, Ability.ResultInterpretation];
export const spec: ViewSpec = {
    viewId: 'binomial-count-summaries',
    generalLabels: claims,
    compatibility: [requireTargetLabels('binomial-count-summaries', [Area.BinomialDistribution, ...claims]),
        selectBinomialCountFocus(['moments'])]
};
export const BinomialCountSummariesViewSchema = {} as const;
export type BinomialCountSummariesViewConfig = ConfigFromSchema<typeof BinomialCountSummariesViewSchema>;
