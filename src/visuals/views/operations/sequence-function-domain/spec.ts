import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'sequence-function-domain',
    generalLabels: [Ability.Interpretation],
    compatibility: [requireTargetLabels('sequence-function-domain', [Area.NumericFunction, Area.FunctionDomain, Ability.Interpretation])]
};
export const SequenceFunctionDomainViewSchema = {} as const;
export type SequenceFunctionDomainViewConfig = ConfigFromSchema<typeof SequenceFunctionDomainViewSchema>;
