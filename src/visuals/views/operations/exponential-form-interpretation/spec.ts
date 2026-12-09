import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'exponential-form-interpretation',
    generalLabels: [Scope.SymbolicAlgebraicRepresentation, Ability.ProcedureExecution, Ability.Interpretation],
    compatibility: [requireTargetLabels('rewrite-and-interpret-exponential-function', [
        Area.ExponentialRewriting, Ability.ProcedureExecution, Ability.Interpretation
    ])]
};

export const ExponentialFormInterpretationViewSchema = {} as const;
export type ExponentialFormInterpretationViewConfig = ConfigFromSchema<typeof ExponentialFormInterpretationViewSchema>;
