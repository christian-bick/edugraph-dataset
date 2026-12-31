export type ScientificValue = Readonly<{coefficient: number; exponent: number; decimal: string}>;

export type ScientificNotationQuantitiesProblem =
    | Readonly<{kind: 'scientific-magnitude'; raw: string; estimate: ScientificValue}>
    | Readonly<{
        kind: 'scientific-factor';
        leftRaw: string; rightRaw: string;
        left: ScientificValue; right: ScientificValue; factor: ScientificValue;
    }>
    | Readonly<{
        kind: 'scientific-calculator';
        value: ScientificValue;
        purpose?: 'scale-comparison' | 'direct-entry';
    }>;

export type ScientificNotationArithmeticProblem = Readonly<{
    kind: 'scientific-notation-arithmetic';
    operation: '+' | '−' | '×' | '÷';
    left: ScientificValue;
    right: ScientificValue;
    result: ScientificValue;
    alignedRightCoefficient: number;
}>;

export type ScientificMeasurementProblem = Readonly<{
    kind: 'scientific-measurement';
    context: 'seafloor spreading' | 'annual glacier movement';
    metres: ScientificValue;
    millimetres: ScientificValue;
    kilometres: ScientificValue;
}>;
