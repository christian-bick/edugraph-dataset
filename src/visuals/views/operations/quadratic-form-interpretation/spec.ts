import {Ability, Area} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const abilities = [Ability.ProcedureExecution, Ability.ResultInterpretation, Ability.TextualReception];
export const spec: ViewSpec = {
    viewId: 'quadratic-form-interpretation',
    generalLabels: abilities,
    compatibility: [requireTargetLabels('interpret-contextual-quadratic-form', [Area.QuadraticExpressionDependence, ...abilities])]
};
export const QuadraticFormInterpretationViewSchema = {} as const;
export type QuadraticFormInterpretationViewConfig = ConfigFromSchema<typeof QuadraticFormInterpretationViewSchema>;
