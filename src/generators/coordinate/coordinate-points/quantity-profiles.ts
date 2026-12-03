import {Area, Scope} from 'edugraph-ts/generated';
import {requiredNumberLabels, type RequiredNumberQuantity} from '../../../lib/fraction-claims.ts';
import {makeSignedRational} from '../../number/signed-rational-helpers.ts';

export type CoordinateCoarseProfile = {
    readonly numberKind: 'integer' | 'fraction' | 'decimal';
    readonly signDomain: 'nonnegative' | 'signed';
    readonly quadrantEvidence: 'ordinary' | 'quadrant-complete';
};
/** Index of a finite mathematical quantity partition within the original coarse domain. */
export type CoordinateQuantityProfile = CoordinateCoarseProfile & {readonly profileId: number};
export interface CoordinateAxisCandidate {
    readonly radius: number; readonly numerator: number; readonly denominator: number; readonly weight: number;
}
export interface CoordinateCandidate {
    readonly x: CoordinateAxisCandidate;
    readonly y: CoordinateAxisCandidate;
    readonly positions: readonly (readonly [number, number])[];
    /** Original probability: axis choices, then a point conditional on those axes. */
    readonly weight: number;
}

function coordinateQuantity(tick: number, axis: CoordinateAxisCandidate,
    numberKind: CoordinateCoarseProfile['numberKind']): RequiredNumberQuantity {
    const value = makeSignedRational(tick * axis.numerator, axis.denominator);
    if (numberKind === 'integer') return {form: 'integer', value: value.numerator};
    if (numberKind === 'fraction') return {form: 'fraction', ...value};
    return {form: 'decimal', scaledInteger: value.numerator * 100 / value.denominator, decimalPlaces: 2};
}

export function coordinateNativeAxes(numberKind: CoordinateCoarseProfile['numberKind']): CoordinateAxisCandidate[] {
    return [2, 3, 4, 5].flatMap(radius => {
        const steps = numberKind === 'integer'
            ? Array.from({length: Math.floor(5 / radius)}, (_, index) => ({numerator: index + 1, denominator: 1}))
            : (numberKind === 'fraction' ? [2, 3, 4] : [2, 4, 5]).map(denominator => ({numerator: 1, denominator}));
        return steps.map(step => ({radius, ...step, weight: 1 / (4 * steps.length)}));
    });
}

/** No candidate deduplication: axis radius and point-path multiplicities remain mathematical support. */
export function coordinateNativeCandidates(context: CoordinateCoarseProfile): CoordinateCandidate[] {
    if (context.quadrantEvidence === 'quadrant-complete' && context.signDomain !== 'signed') return [];
    const signed = context.signDomain === 'signed', axes = coordinateNativeAxes(context.numberKind);
    return axes.flatMap(x => axes.flatMap((y): CoordinateCandidate[] => {
        const xZero = signed ? x.radius : 0, yZero = signed ? y.radius : 0;
        const axisWeight = x.weight * y.weight;
        if (context.quadrantEvidence === 'quadrant-complete') return [{
            x, y, weight: axisWeight,
            positions: [[xZero + 1, yZero + 1], [xZero - 1, yZero + 1], [xZero - 1, yZero - 1], [xZero + 1, yZero - 1],
                [xZero + 2, yZero], [xZero, yZero - 2], [xZero, yZero]] as const
        }];
        const first = [xZero + 1, yZero + 1] as const;
        const second = signed ? [xZero - 1, yZero + 1] as const : [x.radius, yZero] as const;
        const remaining = Array.from({length: x.radius * (signed ? 2 : 1) + 1}, (_, xi) =>
            Array.from({length: y.radius * (signed ? 2 : 1) + 1}, (_, yi) => [xi, yi] as const)).flat()
            .filter(([xi, yi]) => !(xi === first[0] && yi === first[1]) && !(xi === second[0] && yi === second[1]));
        return remaining.map(third => ({x, y, positions: [first, second, third], weight: axisWeight / remaining.length}));
    }));
}

/**
 * Every requested point component and the interpreted scale increment; unused extreme ticks
 * are display context. Fraction notation explicitly retains n/1; decimal notation has two places.
 * Ordered pairs are not a common/unlike-denominator arithmetic relation.
 */
export function coordinateRequiredQuantities(candidate: CoordinateCandidate, context: CoordinateCoarseProfile): RequiredNumberQuantity[] {
    return coordinateQuantities(candidate, context, (tick, axis) => coordinateQuantity(tick, axis, context.numberKind));
}

function coordinateQuantities<T>(candidate: CoordinateCandidate, context: CoordinateCoarseProfile,
    quantity: (tick: number, axis: CoordinateAxisCandidate) => T): T[] {
    const xZero = context.signDomain === 'signed' ? candidate.x.radius : 0;
    const yZero = context.signDomain === 'signed' ? candidate.y.radius : 0;
    return [
        quantity(1, candidate.x), quantity(1, candidate.y),
        ...candidate.positions.flatMap(([x, y]) => [quantity(x - xZero, candidate.x), quantity(y - yZero, candidate.y)])
    ];
}

/** Native paths repeat scales and point values. Classify each distinct quantity set once. */
function coordinateLabelClassifier(context: CoordinateCoarseProfile) {
    const quantities: RequiredNumberQuantity[] = [];
    const indices = new Map<string, number>();
    const labelsBySet = new Map<string, {key: string; labels: string[]}>();
    const indexOf = (tick: number, axis: CoordinateAxisCandidate): number => {
        const key = `${tick * axis.numerator}/${axis.denominator}`;
        const cached = indices.get(key);
        if (cached !== undefined) return cached;
        const index = quantities.length;
        quantities.push(coordinateQuantity(tick, axis, context.numberKind));
        indices.set(key, index);
        return index;
    };
    return (candidate: CoordinateCandidate) => {
        const selected = [...new Set(coordinateQuantities(candidate, context, indexOf))].sort((a, b) => a - b);
        const signature = selected.join(',');
        const cached = labelsBySet.get(signature);
        if (cached) return cached;
        const labels = requiredNumberLabels(selected.map(index => quantities[index]!));
        const result = {key: JSON.stringify(labels), labels};
        labelsBySet.set(signature, result);
        return result;
    };
}

export interface CoordinateProfilePartition {
    readonly config: CoordinateQuantityProfile;
    readonly labels: readonly string[];
    readonly numberLabels: readonly string[];
    readonly weight: number;
    readonly candidates: readonly CoordinateCandidate[];
}

export const coordinateCoarseProfiles: readonly CoordinateCoarseProfile[] =
    (['integer', 'fraction', 'decimal'] as const).flatMap(numberKind =>
        ([['nonnegative', 'ordinary'], ['signed', 'ordinary'], ['signed', 'quadrant-complete']] as const)
            .map(([signDomain, quadrantEvidence]) => ({numberKind, signDomain, quadrantEvidence})));

export const coordinateQuantityProfiles: readonly CoordinateProfilePartition[] = coordinateCoarseProfiles.flatMap(context => {
    const candidates = coordinateNativeCandidates(context);
    const partitions = new Map<string, {labels: string[]; candidates: CoordinateCandidate[]; weight: number}>();
    const classify = coordinateLabelClassifier(context);
    for (const candidate of candidates) {
        const {key, labels} = classify(candidate);
        const partition = partitions.get(key) ?? {labels, candidates: [], weight: 0};
        partition.candidates.push(candidate); partition.weight += candidate.weight; partitions.set(key, partition);
    }
    const coarseLabels = [
        ...(context.numberKind === 'integer' ? [Scope.IntegerNumbers, Scope.RationalNumbers]
            : [context.numberKind === 'fraction' ? Scope.FractionNumbers : Scope.DecimalNumbers]),
        context.signDomain === 'signed' ? Scope.NumbersWithNegatives : Scope.NumbersWithoutNegatives,
        ...(context.quadrantEvidence === 'quadrant-complete' ? [Area.Quadrants, Area.SignNotation] : [])
    ];
    return [...partitions.values()].map((partition, profileId) => ({
        config: {...context, profileId},
        labels: [...new Set([...coarseLabels, ...partition.labels])],
        numberLabels: partition.labels, weight: partition.weight, candidates: partition.candidates
    }));
});

export function findCoordinateQuantityProfile(config: CoordinateQuantityProfile): CoordinateProfilePartition | undefined {
    return coordinateQuantityProfiles.find(profile => profile.config.numberKind === config.numberKind
        && profile.config.signDomain === config.signDomain && profile.config.quadrantEvidence === config.quadrantEvidence
        && profile.config.profileId === config.profileId);
}

