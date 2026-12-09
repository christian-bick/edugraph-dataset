import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'binomial-expansion-interpretation',
    generalLabels: [Ability.Interpretation],
    compatibility: [requireTargetLabels('interpret-binomial-expansion', [Area.BinomialTheorem])]
};
export const BinomialExpansionInterpretationViewSchema = {} as const;
export type BinomialExpansionInterpretationViewConfig = ConfigFromSchema<typeof BinomialExpansionInterpretationViewSchema>;
