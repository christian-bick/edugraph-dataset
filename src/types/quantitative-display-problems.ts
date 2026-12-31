/** Three data values on a quantitative axis with equal intervals. Alternate scales share the data. */
export type QuantitativeDisplayProblem = Readonly<{
    display: 'coordinate-axis' | 'bar-graph';
    feature: 'increment' | 'reference';
    quantity: string;
    unit: string;
    data: readonly [
        Readonly<{name: string; value: number}>,
        Readonly<{name: string; value: number}>,
        Readonly<{name: string; value: number}>
    ];
    reference: number;
    /** A second bar-axis start with the same increment, top tick and category counts. */
    truncatedReference?: number;
    increment: number;
    alternateIncrement: number;
    intervals: number;
    incrementChoices: readonly number[];
    referenceChoices: readonly number[];
}>;
