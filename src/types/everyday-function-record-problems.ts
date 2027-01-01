import type {FunctionPoint} from './functions-and-bivariate-statistics.ts';

export type EverydayFunctionContext = 'ticket-purchase' | 'poster-order' | 'supply-crate';

/** A finite function on the five consecutive whole-number quantities one through five. */
export type EverydayFunctionRecordsProblem = Readonly<{
    kind: 'everyday-function-records';
    context: EverydayFunctionContext;
    fixedAmount: number;
    amountPerItem: number;
    records: readonly FunctionPoint[];
}>;
