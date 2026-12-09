import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'special-triangle-value-derivation',
    generalLabels: [Ability.ConceptDerivation],
    compatibility: [requireTargetLabels('special-triangle-value-derivation', [Area.RightTriangle, Scope.RadianScale, Ability.ConceptDerivation])]
};
export const SpecialTriangleValueDerivationViewSchema = {} as const;
export type SpecialTriangleValueDerivationViewConfig = ConfigFromSchema<typeof SpecialTriangleValueDerivationViewSchema>;
