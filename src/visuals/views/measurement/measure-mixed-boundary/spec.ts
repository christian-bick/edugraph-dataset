import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'measure-mixed-boundary',
    generalLabels: [Area.PerimeterCalculation, Scope.ArabicNumerals, Ability.ProcedureExecution, Ability.VisualDecomposition],
    compatibility: [
        requireTargetLabels('measure-composite-boundary', [
            Area.PerimeterCalculation, Area.Addition, Area.ShapeDecomposition, Area.Rectangle,
            Ability.ProcedureExecution, Ability.VisualDecomposition
        ])
    ]
};

export const MeasureMixedBoundaryViewSchema = {} as const;
export type MeasureMixedBoundaryViewConfig = ConfigFromSchema<typeof MeasureMixedBoundaryViewSchema>;
