import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'proportional-dependence-classification',
    generalLabels: [Scope.TabularAlgebraicRepresentation, Scope.ArabicNumerals,
        Ability.ConceptClassification, Ability.TextualArticulation, Ability.TextualReception],
    compatibility: [requireTargetLabels('compare-direct-and-inverse-proportional-dependence', [
        Area.DirectProportionalDependence, Area.InverseProportionalDependence, Scope.TabularAlgebraicRepresentation,
        Ability.ConceptClassification, Ability.TextualArticulation, Ability.TextualReception
    ])]
};

export const ProportionalDependenceClassificationViewSchema = {} as const;
export type ProportionalDependenceClassificationViewConfig = ConfigFromSchema<typeof ProportionalDependenceClassificationViewSchema>;
