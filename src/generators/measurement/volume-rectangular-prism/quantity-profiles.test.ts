import {Scope} from 'edugraph-ts/generated';
import {describe, expect, it} from 'vitest';
import {requiredNumberLabels} from '../../../lib/fraction-claims.ts';
import {prismRelationProfiles, prismNativeCandidates, prismQuantityProfiles, prismRequiredQuantities,
    findPrismQuantityProfile, type PrismCandidate} from './quantity-profiles.ts';

const identity = ({length, width, height, partitionDenominator}: PrismCandidate) => JSON.stringify([length, width, height, partitionDenominator]);

describe('prism relation-specific quantity partitions', () => {
    it('exhaustively retains ordered native candidates, multiplicities and uniform conditional probability', () => {
        const fractionalCounts = [29, 29, 29, 23, 29, 28], fractionalProfiles = [8, 8, 8, 7, 14, 16];
        for (const [index, [, relationProfile]] of prismRelationProfiles.entries()) {
            for (const numberDomain of ['integer', 'fractional'] as const) {
                const expectedCount = numberDomain === 'fractional' ? fractionalCounts[index]! : index === 0 ? 0 : index === 3 ? 8 : 10;
                const native = prismNativeCandidates({numberDomain, relationProfile});
                const partitions = prismQuantityProfiles.filter(p => p.config.numberDomain === numberDomain && p.config.relationProfile === relationProfile);
                expect(native).toHaveLength(expectedCount);
                expect(partitions).toHaveLength(numberDomain === 'fractional' ? fractionalProfiles[index]! : expectedCount ? 1 : 0);
                const expected = new Set(native.map(identity)), seen = new Set<string>();
                expect(expected.size).toBe(expectedCount);
                for (const partition of partitions) {
                    expect(findPrismQuantityProfile(partition.config)).toBe(partition);
                    expect(partition.weight).toBe(partition.candidates.length / expectedCount);
                    for (const candidate of partition.candidates) {
                        expect(expected.has(identity(candidate))).toBe(true); expect(seen.has(identity(candidate))).toBe(false); seen.add(identity(candidate));
                        expect(partition.weight / partition.candidates.length).toBeCloseTo(1 / expectedCount, 15);
                        const contract = prismRequiredQuantities(candidate, relationProfile);
                        expect(requiredNumberLabels(contract.quantities, contract.operandGroups)).toEqual(partition.numberLabels);
                    }
                }
                expect(seen).toEqual(expected);
            }
        }
        expect(prismQuantityProfiles).toHaveLength(66);
    });
    it('excludes hidden cubes from base-area formulas but includes the required result and its exact written form', () => {
        const candidate = {length: 3, width: 3, height: 2, partitionDenominator: 2} as const;
        const formula = prismRequiredQuantities(candidate, 'base-area-formula');
        expect(formula.quantities).toContainEqual({form: 'fraction', numerator: 9, denominator: 4});
        expect(formula.quantities).toContainEqual({form: 'integer', value: 1});
        expect(formula.quantities).not.toContainEqual({form: 'fraction', numerator: 1, denominator: 2});
        expect(requiredNumberLabels(formula.quantities, formula.operandGroups)).toEqual([
            Scope.ImproperFractions, Scope.IntegerNumbers, Scope.QuarterFractions
        ].sort());
        const packing = prismRequiredQuantities(candidate, 'packing-count');
        expect(packing.quantities).toContainEqual({form: 'fraction', numerator: 1, denominator: 2});
        expect(packing.quantities).toContainEqual({form: 'fraction', numerator: 1, denominator: 8});
        expect(packing.operandGroups).not.toContainEqual([{form: 'fraction', numerator: 3, denominator: 2}, {form: 'fraction', numerator: 3, denominator: 2}]);
        expect(requiredNumberLabels(packing.quantities, packing.operandGroups)).toContain(Scope.UnitFractions);
    });
    it('retains the independent physical layer-volume and regrouping quantities only in their relations', () => {
        const candidate = {length: 3, width: 2, height: 3, partitionDenominator: 4} as const;
        const layer = {form: 'fraction', numerator: 3, denominator: 32};
        const equivalent = prismRequiredQuantities(candidate, 'packing-equivalence');
        expect(equivalent.quantities).toContainEqual(layer);
        expect(prismRequiredQuantities(candidate, 'triple-product').quantities).not.toContainEqual(layer);
        const associative = prismRequiredQuantities({length: 4, width: 3, height: 2, partitionDenominator: 3}, 'associative-triple-product');
        expect(associative.quantities).toContainEqual({form: 'fraction', numerator: 2, denominator: 3});
    });
});
