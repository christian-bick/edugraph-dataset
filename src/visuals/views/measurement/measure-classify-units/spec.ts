import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'measure-classify-units',
    generalLabels: [Scope.ArabicNumerals, Scope.Base10, Ability.ConceptClassification],
    compatibility: [requireTargetLabels('classify-standard-units', [Area.UnitDimensionality, Ability.ConceptClassification])]
};

export const MeasureClassifyUnitsViewSchema = {} as const;
export type MeasureClassifyUnitsViewConfig = ConfigFromSchema<typeof MeasureClassifyUnitsViewSchema>;
