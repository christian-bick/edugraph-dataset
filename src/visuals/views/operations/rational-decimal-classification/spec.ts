import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'rational-decimal-classification',
    generalLabels: [Ability.ConceptClassification],
    compatibility: [requireTargetLabels('rational-decimal-classification', [
        Area.RationalNumberCharacterization, Scope.RationalNumbers, Scope.Base10, Ability.ConceptClassification
    ])]
};

export const RationalDecimalClassificationViewSchema = {} as const;
export type RationalDecimalClassificationViewConfig = ConfigFromSchema<typeof RationalDecimalClassificationViewSchema>;
