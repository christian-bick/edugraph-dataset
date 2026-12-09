import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'quadratic-complex-roots',
    generalLabels: [Ability.ProcedureExecution],
    compatibility: [requireTargetLabels('quadratic-complex-roots', [Area.EquationSolving, Area.ComplexNumberStructure, Scope.ComplexNumbers])]
};
export const QuadraticComplexRootsViewSchema = {} as const;
export type QuadraticComplexRootsViewConfig = ConfigFromSchema<typeof QuadraticComplexRootsViewSchema>;
