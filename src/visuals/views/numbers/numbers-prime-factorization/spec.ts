import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'numbers-prime-factorization',
    generalLabels: [Ability.ProcedureExecution, Scope.ArabicNumerals],
    compatibility: [requireTargetLabels('write-and-check-prime-factorization', [
        Area.Factorization, Area.PrimeNumbers, Ability.ProcedureExecution
    ])]
};

export const NumbersPrimeFactorizationViewSchema = {} as const;
export type NumbersPrimeFactorizationViewConfig = ConfigFromSchema<typeof NumbersPrimeFactorizationViewSchema>;
