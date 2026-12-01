import {Scope} from 'edugraph-ts/generated';

export type MeasurementDataProfile = {
    readonly id: string;
    readonly kind: 'integer' | 'fraction' | 'half' | 'quarter' | 'eighth';
    readonly subdivisions: 1 | 2 | 4 | 8;
    readonly hasWholeMeasurements: boolean;
};
export type MeasurementDataProfileEntry = {readonly profile: MeasurementDataProfile; readonly labels: readonly string[]; readonly mass: number};
const kindLabels = {integer: Scope.IntegerNumbers, fraction: Scope.FractionNumbers,
    half: Scope.HalfFractions, quarter: Scope.QuarterFractions, eighth: Scope.EighthFractions} as const;
const noWholeQuarterMass = (18 / 25) ** 4;

/** Each original kind/frame context has total native probability one. */
export const measurementDataProfiles: readonly MeasurementDataProfileEntry[] = ([
    ['integer', 1, true, 1], ['half', 2, true, 1],
    ['quarter', 4, false, noWholeQuarterMass], ['quarter', 4, true, 1 - noWholeQuarterMass],
    ['eighth', 8, true, 1],
    ['fraction', 4, false, noWholeQuarterMass], ['fraction', 4, true, 1 - noWholeQuarterMass],
    ['fraction', 8, true, 1]
] as const).map(([kind, subdivisions, hasWholeMeasurements, mass]) => ({
    profile: {id: `${kind}-${subdivisions}-${hasWholeMeasurements ? 'whole' : 'fractional'}`,
        kind, subdivisions, hasWholeMeasurements}, mass,
    labels: [...new Set([kindLabels[kind], ...(hasWholeMeasurements ? [Scope.IntegerNumbers] : []),
        ...(subdivisions > 1 ? [Scope.MixedNumbers, Scope.UnitFractions, Scope.HalfFractions] : []),
        ...(subdivisions >= 4 ? [Scope.QuarterFractions] : []),
        ...(subdivisions >= 8 ? [Scope.EighthFractions] : [])])].sort()
}));
