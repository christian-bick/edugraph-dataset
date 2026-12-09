import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'radian-definition', generalLabels: [Ability.ConceptDerivation, Ability.TextualArticulation],
    compatibility: [requireTargetLabels('radian-definition', [Area.ArcSectorProportionality, Scope.RadianScale, Ability.ConceptDerivation, Ability.TextualArticulation])]
};
export const RadianDefinitionViewSchema = {} as const;
export type RadianDefinitionViewConfig = ConfigFromSchema<typeof RadianDefinitionViewSchema>;
