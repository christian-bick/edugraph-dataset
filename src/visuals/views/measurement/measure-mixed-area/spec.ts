import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'measure-mixed-area',
    generalLabels: [Area.AreaCalculation, Scope.ArabicNumerals, Ability.ProcedureExecution, Ability.VisualDecomposition],
    compatibility: [
        requireTargetLabels('measure-composite-area', [
            Area.AreaCalculation, Area.Addition, Area.ShapeDecomposition, Area.Rectangle,
            Ability.ProcedureExecution, Ability.VisualDecomposition
        ]), {
            id: 'assemble-rectangle-with-triangle-or-semicircle',
            dependencies: [Area.Triangle, Area.HalfCircle].flatMap(label => [
                {scope: 'target' as const, label}, {scope: 'generator' as const, label}
            ]),
            predicate: labels => [Area.Triangle, Area.HalfCircle].some(label =>
                labels.has('target', label) && labels.exact('generator', label))
        }
    ]
};

export const MeasureMixedAreaViewSchema = {} as const;
export type MeasureMixedAreaViewConfig = ConfigFromSchema<typeof MeasureMixedAreaViewSchema>;
