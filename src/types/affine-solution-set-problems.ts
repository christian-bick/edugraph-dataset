export type AffineSolutionSetProblem = Readonly<
    | {kind: 'parameterized'; letters: readonly [unknown: string, leftCoefficient: string, leftConstant: string, rightCoefficient: string, rightConstant: string]}
    | {kind: 'inequality'; leftCoefficient: number; leftConstant: number; rightCoefficient: number; rightConstant: number;
        comparison: '<' | '≤' | '>' | '≥'; solution: 'below' | 'above' | 'all' | 'empty'; inclusive: boolean;
        threshold: Readonly<{numerator: number; denominator: number}> | null}
>;
