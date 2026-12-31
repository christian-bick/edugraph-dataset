import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'measure-unit-composition',
    generalLabels: [Ability.ProcedureExecution, Ability.ProcedureUnderstanding,
        Scope.ArabicNumerals, Scope.Base10, Scope.NumbersWithoutNegatives, Scope.NumbersWithoutZero],
    compatibility: [requireTargetLabels('unit-composition-task', [Area.UnitDimensionality])]
};

export const MeasureUnitCompositionViewSchema = {} as const;
export type MeasureUnitCompositionViewConfig = ConfigFromSchema<typeof MeasureUnitCompositionViewSchema>;
