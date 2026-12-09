import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'function-domain-range-identification',
    generalLabels: [Ability.InformationExtraction],
    compatibility: [requireTargetLabels('function-domain-range-identification', [Area.NumericFunction, Area.FunctionDomain, Area.FunctionRange, Ability.InformationExtraction])]
};
export const FunctionDomainRangeIdentificationViewSchema = {} as const;
export type FunctionDomainRangeIdentificationViewConfig = ConfigFromSchema<typeof FunctionDomainRangeIdentificationViewSchema>;
