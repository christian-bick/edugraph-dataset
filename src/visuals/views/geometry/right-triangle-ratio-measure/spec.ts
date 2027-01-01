import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const claims = [Ability.ProcedureIdentification, Ability.ProcedureExecution];
const measures = [Area.AngleCalculation, Area.LengthCalculation];
export const spec: ViewSpec = {
    viewId: 'right-triangle-ratio-measure', generalLabels: claims,
    compatibility: [requireTargetLabels('select-and-use-a-right-triangle-ratio', [Area.RightTriangle, ...claims]), {
        id: 'provided-right-triangle-measure',
        dependencies: measures.flatMap(label => [{scope: 'target' as const, label}, {scope: 'generator' as const, label}]),
        predicate: context => measures.some(label => context.exact('target', label) && context.exact('generator', label))
    }]
};
export const RightTriangleRatioMeasureViewSchema = {} as const;
export type RightTriangleRatioMeasureViewConfig = ConfigFromSchema<typeof RightTriangleRatioMeasureViewSchema>;
