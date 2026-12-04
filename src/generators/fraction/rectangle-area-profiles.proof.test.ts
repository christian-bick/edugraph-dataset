import {Scope} from 'edugraph-ts';
import {describe, expect, it, vi} from 'vitest';
import {finalizeAnnotationLabels} from '../../lib/final-annotations.ts';
import {random} from '../../lib/random.ts';
import {fractionRectangleCandidates} from './rectangle-area-domain.ts';
import {rectangleNumberProfiles, rectangleQuantityContract, sampleRectangleCandidate} from './rectangle-area-profiles.ts';
import type {RectangleRelation} from './rectangle-area-profiles.ts';
vi.mock('../../lib/random.ts', () => ({random: vi.fn()}));
const relations: RectangleRelation[] = ['area-product', 'lattice-product', 'tiling-proof'];
// Independent arithmetic oracle over the explicitly assessed native quantities.
function expectedLabels(index: number, relation: RectangleRelation) {
    const c = fractionRectangleCandidates[index]!, a = c.length, b = c.width, L = c.partitionDenominator;
    const fractions = [a, b, {numerator: a.numerator * b.numerator, denominator: a.denominator * b.denominator}];
    if (relation !== 'area-product') fractions.push({numerator: 1, denominator: L});
    if (relation === 'tiling-proof') fractions.push({numerator: 1, denominator: L * L},
        {numerator: c.columns, denominator: L * L}, {numerator: c.rows * c.columns, denominator: L * L});
    const labels: string[] = relation === 'tiling-proof' ? [Scope.IntegerNumbers] : [];
    const denominators: Record<number, string> = {2: Scope.HalfFractions, 3: Scope.ThirdFractions,
        4: Scope.QuarterFractions, 6: Scope.SixthFractions, 8: Scope.EighthFractions, 10: Scope.TenthFractions};
    for (const f of fractions) {
        labels.push(f.numerator >= f.denominator ? Scope.ImproperFractions
            : f.numerator === 1 ? Scope.UnitFractions : Scope.NonUnitFractions);
        if (f.numerator % f.denominator === 0) labels.push(Scope.IntegerNumbers);
        if (denominators[f.denominator]) labels.push(denominators[f.denominator]!);
    }
    if (a.numerator === b.numerator) labels.push(Scope.CommonNumerator);
    labels.push(a.denominator === b.denominator ? Scope.CommonDenominator : Scope.UnlikeDenominators);
    return finalizeAnnotationLabels(labels);
}
describe('complete rectangle profiles and native probability law', () => {
    it.each(relations)('%s partitions every native occurrence without loss or overlap', relation => {
        const profiles = rectangleNumberProfiles[relation];
        const all = profiles.flatMap(p => [...p.value.candidateIndices]);
        expect([...all].sort((a,b) => a-b)).toEqual(Array.from({length: 318}, (_, i) => i));
        expect(profiles.reduce((sum,p) => sum+p.mass,0)).toBeCloseTo(1,14);
        for (const p of profiles) for (const [position,index] of p.value.candidateIndices.entries()) {
            expect(p.labels).toEqual(expectedLabels(index, relation));
            expect(p.mass / p.value.candidateIndices.length).toBeCloseTo(1 / 318,16);
            vi.mocked(random).mockReturnValue((position + 0.5) / p.value.candidateIndices.length);
            expect(sampleRectangleCandidate(p.value,relation,'test')).toEqual(fractionRectangleCandidates[index]);
        }
    });
    it('distinguishes hidden lattice values from required construction and tile evidence', () => {
        const index = fractionRectangleCandidates.findIndex(c => c.length.numerator===7 && c.length.denominator===6
            && c.width.numerator===8 && c.width.denominator===6);
        expect(index).toBeGreaterThanOrEqual(0);
        const product = expectedLabels(index,'area-product'), lattice = expectedLabels(index,'lattice-product');
        expect(product).not.toContain(Scope.UnitFractions); expect(product).toContain(Scope.ImproperFractions);
        expect(lattice).toContain(Scope.UnitFractions); expect(lattice).toContain(Scope.ImproperFractions);
        const c = fractionRectangleCandidates[index]!;
        expect(rectangleQuantityContract(c,'area-product').quantities).toHaveLength(3);
        expect(rectangleQuantityContract(c,'lattice-product').quantities).toHaveLength(4);
        expect(rectangleQuantityContract(c,'tiling-proof').quantities).toHaveLength(10);
    });
    it('rejects missing, empty, reordered and incomplete subsets', () => {
        expect(() => sampleRectangleCandidate(undefined,'area-product','test')).toThrow();
        for (const candidateIndices of [[],[-1],[0]]) expect(() => sampleRectangleCandidate({candidateIndices},'area-product','test')).toThrow();
        const reversed = [...rectangleNumberProfiles['area-product'][0]!.value.candidateIndices].reverse();
        expect(() => sampleRectangleCandidate({candidateIndices:reversed},'area-product','test')).toThrow();
    });
});
