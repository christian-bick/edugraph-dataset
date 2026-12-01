import type {MeasurementLinePlotFractionProblem} from '../../types/problems.ts';

export const MEASUREMENT_LINE_PLOT_IDENTITY_VERSION = 'beaker-observation-multiset-v1';

/** Pair-scoped policy identity; unrelated payload families keep their existing hashes. */
export function measurementLinePlotIdentityVersion(problemType: string | null | undefined): string | undefined {
    return problemType === 'MeasurementLinePlotFractionProblem' ? MEASUREMENT_LINE_PLOT_IDENTITY_VERSION : undefined;
}

/**
 * Beakers are indistinguishable observations, so their order is not mathematical
 * content. Preserve multiplicity, exact notation and every relation field. This
 * projection is used only for identity: it never changes the native draw, its
 * shuffle, the rendered addend order or the PRNG continuation.
 */
export function measurementLinePlotIdentityData(data: MeasurementLinePlotFractionProblem): MeasurementLinePlotFractionProblem {
    return {...data, observationNumerators: [...data.observationNumerators].sort((a, b) => a - b) as
        [number, number, number, number, number]};
}
