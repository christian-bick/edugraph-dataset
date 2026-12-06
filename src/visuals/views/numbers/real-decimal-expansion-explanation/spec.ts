import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'real-decimal-expansion-explanation',
    generalLabels: [Ability.ConceptGeneralization],
    compatibility: [requireTargetLabels('real-decimal-expansion-explanation', [Area.DecimalNotation, Scope.RealNumbers, Ability.ConceptGeneralization])]
};

export const RealDecimalExpansionExplanationViewSchema = {} as const;
export type RealDecimalExpansionExplanationViewConfig = ConfigFromSchema<typeof RealDecimalExpansionExplanationViewSchema>;
