import {Area, Scope} from 'edugraph-ts/generated';
import {requiredNumberLabels, type RequiredNumberQuantity} from '../../../lib/fraction-claims.ts';
import {makeSignedRational} from '../../number/signed-rational-helpers.ts';
import type {FractionalPrismRelationProfile} from '../fractional-rectangular-prism-helpers.ts';

export const prismRelationProfiles = [
    [[Area.MeasuringVolume, Scope.CubeScale], 'packing-count'],
    [[Area.MeasuringVolume, Area.Equation, Scope.CubeScale], 'packing-equivalence'],
    [[Scope.CubeScale, Scope.ThreeOperands], 'triple-product'],
    [[Scope.CubeScale, Scope.ThreeOperands, Area.AssociativeLaw], 'associative-triple-product'],
    [[Area.Equation, Scope.ThreeOperands], 'edge-formula'],
    [[Area.Equation, Scope.TwoOperands], 'base-area-formula']
] as const;
export type PrismCoarseProfile = {readonly relationProfile: FractionalPrismRelationProfile; readonly numberDomain: 'integer' | 'fractional'};
/** A finite mathematical partition, selected before any concrete measurements are sampled. */
export type PrismQuantityProfile = PrismCoarseProfile & {readonly profileId: number};
export type PrismCandidate = {readonly length: 2 | 3 | 4; readonly width: 2 | 3; readonly height: 2 | 3; readonly partitionDenominator: number};

export const prismNativeDimensions = ([2, 3, 4] as const).flatMap(length =>
    ([2, 3] as const).flatMap(width => ([2, 3] as const)
        .filter(height => length !== width || width !== height)
        .map(height => ({length, width, height}))));

/** Ordered dimensions and their original multiplicity are retained. */
export function prismNativeCandidates(context: PrismCoarseProfile): PrismCandidate[] {
    if (context.numberDomain === 'integer' && context.relationProfile === 'packing-count') return [];
    return (context.numberDomain === 'integer' ? [1] : [2, 3, 4]).flatMap(partitionDenominator =>
        prismNativeDimensions.filter(({length, width, height}) =>
            (context.numberDomain === 'integer' || [length, width, height].some(value => value % partitionDenominator !== 0))
            && (context.relationProfile !== 'associative-triple-product' || length !== height)
            && (context.numberDomain === 'integer' || context.relationProfile !== 'base-area-formula'
                || length * width % (partitionDenominator ** 2) !== 0 || height % partitionDenominator !== 0))
            .map(dimensions => ({...dimensions, partitionDenominator})));
}

const quantity = (numerator: number, denominator = 1): RequiredNumberQuantity => {
    const reduced = makeSignedRational(numerator, denominator);
    return reduced.denominator === 1 ? {form: 'integer', value: reduced.numerator}
        : {form: 'fraction', ...reduced};
};

/**
 * Required givens, results and proof quantities of each existing mathematical relation.
 * Formula profiles deliberately omit hidden unit-cube work. Denominator-one prism values
 * render as integers; integer counts are distinct from the physical fractions they measure.
 */
export function prismRequiredQuantities(candidate: PrismCandidate, relation: FractionalPrismRelationProfile): {
    quantities: RequiredNumberQuantity[]; operandGroups: RequiredNumberQuantity[][];
} {
    const {length: c, width: r, height: h, partitionDenominator: n} = candidate;
    const length = quantity(c, n), width = quantity(r, n), height = quantity(h, n);
    const base = quantity(c * r, n * n), volume = quantity(c * r * h, n ** 3);
    const quantities: RequiredNumberQuantity[] = relation === 'base-area-formula'
        ? [base, height, volume] : [length, width, height, volume];
    const operandGroups: RequiredNumberQuantity[][] = [];
    const product = (left: RequiredNumberQuantity, right: RequiredNumberQuantity, result: RequiredNumberQuantity) => {
        quantities.push(left, right, result);
        operandGroups.push([left, right]);
    };
    if (relation === 'base-area-formula') product(base, height, volume);
    else if (relation === 'edge-formula') {
        product(length, width, base);
        product(base, height, volume);
    } else {
        const columns = quantity(c), rows = quantity(r), layers = quantity(h);
        const layerCount = quantity(c * r), cubeCount = quantity(c * r * h);
        const edge = quantity(1, n), face = quantity(1, n * n), cube = quantity(1, n ** 3);
        product(columns, rows, layerCount);
        product(layerCount, layers, cubeCount);
        product(edge, edge, face);
        product(face, edge, cube);
        product(cubeCount, cube, volume);
        // Bare packing count never asks for the hidden physical base area.
        if (relation !== 'packing-count') {
            product(length, width, base);
            product(base, height, volume);
        }
        if (relation === 'packing-equivalence') {
            product(columns, edge, length);
            product(rows, edge, width);
            product(layers, edge, height);
            const layerVolume = quantity(c * r, n ** 3);
            product(layerCount, cube, layerVolume);
            product(base, edge, layerVolume);
            product(layers, layerVolume, volume);
        }
        if (relation === 'associative-triple-product') {
            const widthHeight = quantity(r * h, n * n);
            product(width, height, widthHeight);
            product(length, widthHeight, volume);
        }
    }
    return {quantities, operandGroups};
}

export interface PrismProfilePartition {
    readonly config: PrismQuantityProfile;
    readonly labels: readonly string[];
    readonly numberLabels: readonly string[];
    readonly weight: number;
    readonly candidates: readonly PrismCandidate[];
}

export const prismQuantityProfiles: readonly PrismProfilePartition[] = prismRelationProfiles.flatMap(([relationLabels, relationProfile]) =>
    (['integer', 'fractional'] as const).flatMap(numberDomain => {
        const candidates = prismNativeCandidates({relationProfile, numberDomain});
        const partitions = new Map<string, {labels: string[]; candidates: PrismCandidate[]}>();
        for (const candidate of candidates) {
            const contract = prismRequiredQuantities(candidate, relationProfile);
            const labels = requiredNumberLabels(contract.quantities, contract.operandGroups);
            const key = JSON.stringify(labels), partition = partitions.get(key) ?? {labels, candidates: []};
            partition.candidates.push(candidate); partitions.set(key, partition);
        }
        return [...partitions.values()].map((partition, profileId) => ({
            config: {relationProfile, numberDomain, profileId},
            labels: [...new Set([...relationLabels, numberDomain === 'integer' ? Scope.IntegerNumbers : Scope.FractionNumbers, ...partition.labels])],
            numberLabels: partition.labels,
            weight: partition.candidates.length / candidates.length,
            candidates: partition.candidates
        }));
    }));

export function findPrismQuantityProfile(config: PrismQuantityProfile): PrismProfilePartition | undefined {
    return prismQuantityProfiles.find(profile => profile.config.numberDomain === config.numberDomain
        && profile.config.relationProfile === config.relationProfile && profile.config.profileId === config.profileId);
}

