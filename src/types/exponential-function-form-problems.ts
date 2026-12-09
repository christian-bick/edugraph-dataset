import type {SignedRational} from './problems.ts';

/** Equivalent expressions use the same time input measured in years. */
export type ExponentialFunctionFormsProblem = Readonly<{
    quantity: 'membership' | 'machine value' | 'population';
    start: number;
    givenFactor: Readonly<SignedRational>;
    periodsPerYear: 2 | 4 | 12;
    givenPeriod: 'year' | 'within-year';
}>;
