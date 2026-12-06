import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'irrational-number-classification',
    generalLabels: [Ability.ConceptClassification],
    compatibility: [requireTargetLabels('irrational-number-classification', [Area.RationalNumberCharacterization, Scope.IrrationalNumbers, Ability.ConceptClassification])]
};

export const IrrationalNumberClassificationViewSchema = {} as const;
export type IrrationalNumberClassificationViewConfig = ConfigFromSchema<typeof IrrationalNumberClassificationViewSchema>;
