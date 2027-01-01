export type BinomialSampleContext = 'inspection' | 'game' | 'germination';
export type BinomialSampleCounts = Readonly<{trials: number; hits: number}>;
export type NormalPrecisionSample = BinomialSampleCounts & Readonly<{
    interval: readonly [lowerThousandths: number, upperThousandths: number];
}>;

export type BinomialSampleProblem = Readonly<{kind: 'binomial-samples'; context: BinomialSampleContext}> & (
    | Readonly<{relation: 'estimate'; sample: BinomialSampleCounts}>
    | Readonly<{relation: 'precision'; confidence: 95; samples: readonly [NormalPrecisionSample, NormalPrecisionSample]}>
);

/** A nominal 95% normal interval. Round its half-width once so displayed distances are exact. */
export function normalInterval95({trials, hits}: BinomialSampleCounts): NormalPrecisionSample['interval'] {
    const center = 1000 * hits / trials;
    const squaredNumerator = 1960 ** 2 * hits * (trials - hits);
    const squaredDenominator = trials ** 3;
    const below = Math.floor(Math.sqrt(squaredNumerator / squaredDenominator));
    // Compare the squared half-integer threshold using exact integers over the supported sample sizes.
    const halfWidth = below + Number(4 * squaredNumerator >= squaredDenominator * (2 * below + 1) ** 2);
    return [center - halfWidth, center + halfWidth];
}
