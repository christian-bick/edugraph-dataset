import {Ability, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'symbolic-number-neighbors',
    generalLabels: [Scope.ArabicNumerals, Ability.ProcedureExecution],
    compatibility: [
        requireTargetLabels('whole-number-neighbor-task', [Scope.NumbersSmaller1000000, Scope.StepsOf1]),
        {
            id: 'one-million-endpoint-profile',
            dependencies: [{scope: 'generator', label: Scope.NumbersSmaller1000000}, {scope: 'generator', label: Scope.StepsOf1}],
            predicate: labels => labels.exact('generator', Scope.NumbersSmaller1000000) && labels.exact('generator', Scope.StepsOf1)
        }
    ]
};

export const SymbolicNumberNeighborsViewSchema = {} as const;
export type SymbolicNumberNeighborsViewConfig = ConfigFromSchema<typeof SymbolicNumberNeighborsViewSchema>;
