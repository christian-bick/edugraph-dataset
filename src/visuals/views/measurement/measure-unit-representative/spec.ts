import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const claims = [Ability.ConceptSpecification, Ability.Interpretation];
export const spec: ViewSpec = {viewId: 'measure-unit-representative', generalLabels: [Scope.ArabicNumerals, Scope.Base10, ...claims],
    compatibility: [requireTargetLabels('identify-a-familiar-unit-reference', [Area.Estimation, ...claims])]};
export const MeasureUnitRepresentativeViewSchema = {} as const;
export type MeasureUnitRepresentativeViewConfig = ConfigFromSchema<typeof MeasureUnitRepresentativeViewSchema>;
