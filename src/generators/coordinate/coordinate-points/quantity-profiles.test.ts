import {Scope} from 'edugraph-ts/generated';
import {describe, expect, it} from 'vitest';
import {requiredNumberLabels} from '../../../lib/fraction-claims.ts';
import {coordinateCoarseProfiles, coordinateNativeCandidates, coordinateQuantityProfiles, coordinateRequiredQuantities,
    findCoordinateQuantityProfile, type CoordinateCandidate, type CoordinateCoarseProfile} from './quantity-profiles.ts';

const sameContext = (a: CoordinateCoarseProfile, b: CoordinateCoarseProfile) =>
    a.numberKind === b.numberKind && a.signDomain === b.signDomain && a.quadrantEvidence === b.quadrantEvidence;
const identity = (candidate: CoordinateCandidate) => JSON.stringify([candidate.x.radius, candidate.x.numerator, candidate.x.denominator,
    candidate.y.radius, candidate.y.numerator, candidate.y.denominator, candidate.positions]);
const gcd = (a: bigint, b: bigint): bigint => {while (b) [a, b] = [b, a % b]; return a;};
const add = ([a, b]: readonly bigint[], [c, d]: readonly bigint[]): readonly bigint[] => {
    const n = a! * d! + c! * b!, denominator = b! * d!, divisor = gcd(n, denominator);
    return [n / divisor, denominator / divisor];
};
/** Independent probability from the old sequential draws, not the partition's stored mass. */
function nativeProbability(candidate: CoordinateCandidate, context: CoordinateCoarseProfile): readonly bigint[] {
    const stepChoices = (radius: number) => context.numberKind === 'integer' ? Math.floor(5 / radius) : 3;
    const axisPaths = 16 * stepChoices(candidate.x.radius) * stepChoices(candidate.y.radius);
    const length = (radius: number) => radius * (context.signDomain === 'signed' ? 2 : 1) + 1;
    const pointChoices = context.quadrantEvidence === 'quadrant-complete' ? 1 : length(candidate.x.radius) * length(candidate.y.radius) - 2;
    return [1n, BigInt(axisPaths * pointChoices)];
}

describe('coordinate quantity partitions', () => {
    it('exhaustively retains every old path and its exact hierarchical law within all nine contexts', () => {
        const pathCounts = [391, 1319, 25, 2628, 8928, 144, 2628, 8928, 144];
        const profileCounts = [1, 1, 1, 21, 49, 8, 1, 2, 1];
        for (const [index, context] of coordinateCoarseProfiles.entries()) {
            const native = coordinateNativeCandidates(context), partitions = coordinateQuantityProfiles.filter(p => sameContext(p.config, context));
            expect(native).toHaveLength(pathCounts[index]!); expect(partitions).toHaveLength(profileCounts[index]!);
            const expected = new Set(native.map(identity)), observed = new Set<string>();
            expect(expected.size).toBe(native.length);
            let total: readonly bigint[] = [0n, 1n];
            for (const partition of partitions) {
                let mass: readonly bigint[] = [0n, 1n];
                expect(findCoordinateQuantityProfile(partition.config)).toBe(partition);
                for (const candidate of partition.candidates) {
                    const key = identity(candidate);
                    expect(expected.has(key)).toBe(true); expect(observed.has(key)).toBe(false); observed.add(key);
                    const probability = nativeProbability(candidate, context);
                    expect(candidate.weight).toBeCloseTo(Number(probability[0]) / Number(probability[1]), 15);
                    mass = add(mass, probability);
                    expect(requiredNumberLabels(coordinateRequiredQuantities(candidate, context))).toEqual(partition.numberLabels);
                }
                expect(partition.weight).toBeCloseTo(Number(mass[0]) / Number(mass[1]), 12);
                total = add(total, mass);
            }
            expect(total).toEqual([1n, 1n]); expect(observed).toEqual(expected);
        }
        expect(coordinateNativeCandidates({numberKind: 'fraction', signDomain: 'nonnegative', quadrantEvidence: 'quadrant-complete'})).toEqual([]);
    });
    it('keeps unused axis extremes outside the quantity contract and treats zero/equality notation explicitly', () => {
        const context = {numberKind: 'fraction', signDomain: 'signed', quadrantEvidence: 'ordinary'} as const;
        const axis = {radius: 5, numerator: 1, denominator: 2, weight: 1 / 12};
        const candidate: CoordinateCandidate = {x: axis, y: axis, positions: [[6, 6], [4, 6], [5, 5]], weight: 1};
        const quantities = coordinateRequiredQuantities(candidate, context);
        expect(quantities).toContainEqual({form: 'fraction', numerator: 0, denominator: 1});
        expect(quantities).toContainEqual({form: 'fraction', numerator: -1, denominator: 2});
        expect(quantities).not.toContainEqual({form: 'fraction', numerator: 5, denominator: 2});
        const labels = requiredNumberLabels(quantities);
        expect(labels).toContain(Scope.IntegerNumbers); expect(labels).toContain(Scope.UnitFractions);
        expect(labels).not.toContain(Scope.ImproperFractions); expect(labels).not.toContain(Scope.UnlikeDenominators);
        const equality = coordinateRequiredQuantities({...candidate, positions: [[7, 7]]}, context);
        expect(equality).toContainEqual({form: 'fraction', numerator: 1, denominator: 1});
        expect(requiredNumberLabels(equality)).toContain(Scope.ImproperFractions);
        const decimals = coordinateRequiredQuantities(candidate, {...context, numberKind: 'decimal'});
        expect(decimals).toContainEqual({form: 'decimal', scaledInteger: 0, decimalPlaces: 2});
        expect(requiredNumberLabels(decimals)).toContain(Scope.HundredthDecimals);
        expect(requiredNumberLabels(decimals)).not.toContain(Scope.FractionNumbers);
    });
});
