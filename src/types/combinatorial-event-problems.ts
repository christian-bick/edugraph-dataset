import type {SignedRational} from './problems.ts';

export type CountingMethod = 'ordered-subset' | 'permutation' | 'combination';
export type SelectionEvent =
    | Readonly<{kind:'podium'; fixedPlace:number}>
    | Readonly<{kind:'lineup'; rule:'ordered-adjacent' | 'fixed-ends'}>
    | Readonly<{kind:'committee'; rule:'include-both' | 'include-exclude'}>;
/** Multiplier times an ordered selection, a full factorial, or an unordered subset count. */
export type SelectionCount = Readonly<{
    method:CountingMethod; n:number; k:number; multiplier:number; numeratorFactors:readonly number[];
    denominatorFactors:readonly number[]; baseCount:number; result:number;
}>;
export type CombinatorialEventSelectionsProblem = Readonly<{
    entrants:readonly string[]; k:number; designated:readonly [string,string]; event:SelectionEvent;
    sampling:'uniform-arrangements' | 'uniform-subsets'; total:SelectionCount; favorable:SelectionCount; probability:SignedRational;
}>;
