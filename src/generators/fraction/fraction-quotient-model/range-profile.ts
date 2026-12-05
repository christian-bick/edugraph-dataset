import {Scope} from 'edugraph-ts';

export const quotientRangeMappings = [[Scope.NumbersSmaller5, 5], [Scope.NumbersSmaller10, 10],
    [Scope.NumbersSmaller20, 20], [Scope.NumbersSmaller100, 100]] as const;

export const quotientUpperBounds = (role: 'notation' | 'whole-sharing' | 'unit-divisor', zero: boolean): readonly number[] =>
    role === 'unit-divisor' ? zero ? [5] : [5, 10, 20, 100] : [5, 10];
