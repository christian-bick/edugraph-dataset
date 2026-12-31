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

export const profileLabels = [...new Set(measurementDataProfiles.flatMap(entry => entry.labels))];
const choicesFor = (matches: (profile: MeasurementDataProfile) => boolean) =>
    measurementDataProfiles.filter(entry => matches(entry.profile)).map(entry => entry.labels);

export const originalKinds = Object.entries(kindLabels).map(([kind, label]) => ({
    kind, label, alternatives: choicesFor(profile => profile.kind === kind)
}));
export const numberChoices = choicesFor(({kind}) => kind === 'integer' || kind === 'fraction');

function supportsFrame(profile: MeasurementDataProfile, singleFrame: boolean) {
    if (profile.kind === 'fraction') return profile.subdivisions === (singleFrame ? 8 : 4);
    return profile.kind !== 'integer' || !singleFrame;
}

export const singleFrameChoices = choicesFor(profile => supportsFrame(profile, true));
export const otherFrameChoices = choicesFor(profile => supportsFrame(profile, false));

// A completed profile can contain several fraction labels. Only the original kind routes the request.
export function matchesMeasurement(selected: (label: string) => boolean, requested: (label: string) => boolean) {
    const labels = profileLabels.filter(selected);
    const profile = measurementDataProfiles.find(entry =>
        entry.labels.length === labels.length && entry.labels.every(label => labels.includes(label)))?.profile;
    return !!profile && originalKinds.every(({kind, label}) => !requested(label) || profile.kind === kind)
        && supportsFrame(profile, selected(Scope.SingleFrameOfReference));
}
