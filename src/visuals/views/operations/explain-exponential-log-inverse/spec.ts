import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'explain-exponential-log-inverse',
    generalLabels: [Scope.SymbolicAlgebraicRepresentation, Ability.Interpretation],
    compatibility: [requireTargetLabels('explain-exponential-log-inverse', [Area.Logarithm, Area.Exponentiation, Area.FunctionInversion, Ability.Interpretation])]
};
export const ExplainExponentialLogInverseViewSchema = {} as const;
export type ExplainExponentialLogInverseViewConfig = ConfigFromSchema<typeof ExplainExponentialLogInverseViewSchema>;
