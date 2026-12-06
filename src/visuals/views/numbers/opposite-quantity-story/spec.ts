import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'opposite-quantity-story',
    generalLabels: [Ability.TextualArticulation],
    compatibility: [requireTargetLabels('describe-additive-cancellation', [Area.Addition, Area.InverseElement, Ability.TextualArticulation])]
};

export const OppositeQuantityStoryViewSchema = {} as const;
export type OppositeQuantityStoryViewConfig = ConfigFromSchema<typeof OppositeQuantityStoryViewSchema>;
