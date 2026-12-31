type Pair<Value> = readonly [Value, Value];

type ProposedMeasurementSetup = Readonly<{
    maximumHundredths: number;
    incrementHundredths: number;
    requiredMaximumHundredths: number;
    requiredIncrementHundredths: number;
    rangeFits: boolean;
    resolutionFits: boolean;
}>;

/** Source readings and comparison limits are exact hundredths of the named unit. */
export type ContextualMeasurementSourceProblem = Readonly<{
    kind: 'contextual-measurement-source';
    outcome: Readonly<{
        totalHundredths: number;
        limitHundredths: number;
        withinLimit: boolean;
        proposedWithinLimit: boolean;
    }>;
}> & (
    | Readonly<{
        measure: 'length';
        unit: 'm';
        objects: Pair<Readonly<{lengthHundredths: number; widthHundredths: number}>>;
        method: ProposedMeasurementSetup & Readonly<{setup: 'zero-aligned' | 'offset-end-reading'}>;
    }>
    | Readonly<{
        measure: 'mass';
        unit: 'kg';
        objects: Pair<Readonly<{loadedHundredths: number; emptyHundredths: number}>>;
        method: ProposedMeasurementSetup & Readonly<{setup: 'fully-supported' | 'partly-supported'}>;
    }>
);
