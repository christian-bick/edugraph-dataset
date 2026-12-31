import type {
    DecimalStandardAddSubtractProblem, DecimalStandardDivisionProblem, DecimalStandardMultiplicationProblem, ExactDecimalValue
} from './problems.ts';

type CompetingMethods<Plan> = readonly [Plan, Plan];

export interface DecimalColumnSetup {
    readonly alignment: 'decimal-point' | 'last-digit';
    readonly topNumeral: string;
    readonly bottomNumeral: string;
}

export interface DecimalProductSetup {
    readonly decimalPlaces: number;
}

export interface DecimalQuotientSetup {
    readonly dividend: ExactDecimalValue;
    readonly divisor: number;
}

/** Two competing preparations of a single decimal calculation and its exact written work. */
export type DecimalMethodComparisonProblem = Readonly<{kind: 'decimal-method-comparison'}> & (
    | Readonly<{operation: 'addition' | 'subtraction'; work: DecimalStandardAddSubtractProblem; methods: CompetingMethods<DecimalColumnSetup>}>
    | Readonly<{operation: 'multiplication'; work: DecimalStandardMultiplicationProblem; methods: CompetingMethods<DecimalProductSetup>}>
    | Readonly<{operation: 'division'; work: DecimalStandardDivisionProblem; methods: CompetingMethods<DecimalQuotientSetup>}>
);
