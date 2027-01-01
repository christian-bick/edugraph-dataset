export type MixedMeasurementParts = Readonly<{
    wholeLarger: number;
    remainderSmallerHundredths: number;
}>;

/** Split an exact single-unit amount at the whole larger-unit boundary. */
export function splitMixedMeasurement(largerHundredths: number, factor: number): MixedMeasurementParts {
    return {
        wholeLarger: Math.floor(largerHundredths / 100),
        remainderSmallerHundredths: (largerHundredths % 100) * factor
    };
}
