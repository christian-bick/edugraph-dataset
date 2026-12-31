import {Ability, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';
import {arithmeticPropertiesDisplayCapacity} from '../arithmetic-properties-compatibility.ts';

export const spec: ViewSpec = {
    viewId: 'operations-property-identification',
    generalLabels: [Scope.ArabicNumerals, Ability.ConceptClassification],
    compatibility: [
        arithmeticPropertiesDisplayCapacity,
        requireTargetLabels('identify-arithmetic-property', [Ability.ConceptClassification])
    ]
};

export const OperationsPropertyIdentificationViewSchema = {} as const;
export type OperationsPropertyIdentificationViewConfig = ConfigFromSchema<typeof OperationsPropertyIdentificationViewSchema>;
