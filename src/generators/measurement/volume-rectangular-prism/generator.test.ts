import {describe, expect, it} from 'vitest';
import {prismQuantityProfiles} from './quantity-profiles.ts';
import {getRandomState, random, setSeed} from '../../../lib/random.ts';
import {IntegerRectangularPrismVolumeProblem as RectangularPrismVolumeProblem, UnitCubeCell} from '../../../types/problems.ts';
import {VolumeRectangularPrismGenerator} from './generator.ts';
import {VolumeRectangularPrismGeneratorConfig} from './spec.ts';

const expectedCells = (length: number, width: number, height: number): UnitCubeCell[] => {
    const cells: UnitCubeCell[] = [];
    for (let layer = 0; layer < height; layer++) {
        for (let row = 0; row < width; row++) {
            for (let column = 0; column < length; column++) cells.push({column, row, layer});
        }
    }
    return cells;
};

const expectExactPrism = (data: RectangularPrismVolumeProblem): void => {
    const {length, width, height} = data.dimensions;
    expect(data.kind).toBe('rectangular-prism-volume');
    expect(data.unitId).toBe('generic');
    expect(data.unitCubeEdgeLength).toBe(1);
    expect([2, 3, 4]).toContain(length);
    expect([2, 3]).toContain(width);
    expect([2, 3]).toContain(height);
    expect(new Set([length, width, height]).size).toBeGreaterThan(1);
    expect(data.baseAreaSquareUnits).toBe(length * width);
    expect(data.volumeCubicUnits).toBe(length * width * height);
    expect(data.cubeCount).toBe(data.volumeCubicUnits);
    expect(data.cubeCount).toBeGreaterThanOrEqual(12);
    expect(data.cubeCount).toBeLessThanOrEqual(36);

    const cells = expectedCells(length, width, height);
    expect(data.occupiedCells).toEqual(cells);
    expect(new Set(cells.map(cell => JSON.stringify(cell))).size).toBe(data.cubeCount);
    expect(data.heightLayers).toEqual(Array.from({length: height}, (_, index) => ({
        index,
        cells: cells.filter(cell => cell.layer === index),
        cubeCount: length * width
    })));
    expect(data.heightLayers.flatMap(layer => layer.cells)).toEqual(cells);

    if (data.measuredInput.kind === 'three-edges') {
        expect(data.measuredInput).toEqual({kind: 'three-edges',
            lengthUnits: length, widthUnits: width, heightUnits: height});
    } else {
        expect(data.measuredInput).toEqual({kind: 'base-area-height',
            baseAreaSquareUnits: length * width, heightUnits: height});
    }
};

describe('VolumeRectangularPrismGenerator', () => {
    const generator = new VolumeRectangularPrismGenerator();
    it('preserves integer geometry across every relation and native dimension', () => {
        for (const partition of prismQuantityProfiles.filter(p => p.config.numberDomain === 'integer')) {
            const relationProfile = partition.config.relationProfile;
            const shapes = new Set<string>();
            for (let seed = 0; seed < 100; seed++) {
                setSeed(relationProfile + '-' + seed);
                const data = generator.generate({quantityProfile: {...partition.config, numberDomain: 'integer'}}).data;
                expectExactPrism(data);
                const {length, width, height} = data.dimensions;
                shapes.add(JSON.stringify([length, width, height]));
                expect(Boolean(data.countedPackingEquivalence)).toBe(relationProfile === 'packing-equivalence');
                expect(Boolean(data.modeledTripleProduct)).toBe(['triple-product', 'associative-triple-product'].includes(relationProfile));
                expect(Boolean(data.associativeRegrouping)).toBe(relationProfile === 'associative-triple-product');
                if (data.associativeRegrouping) {
                    expect(length).not.toBe(height);
                    expect(data.associativeRegrouping.widthHeightProduct).toBe(width * height);
                    expect(data.associativeRegrouping.columnSlices.flatMap(slice => slice.cells)).toHaveLength(data.cubeCount);
                }
                expect(data.measuredInput.kind).toBe(relationProfile === 'base-area-formula' ? 'base-area-height' : 'three-edges');
                setSeed(relationProfile + '-' + seed);
                expect(generator.generate({quantityProfile: partition.config}).data).toEqual(data);
            }
            expect(shapes.size).toBe(partition.candidates.length);
        }
    });
    it.each(prismQuantityProfiles.filter(p => p.config.numberDomain === 'fractional'))(
        'preserves exact fractional geometry and replay for $config.relationProfile partition $config.profileId', partition => {
            const relationProfile = partition.config.relationProfile;
            const seen = new Set<string>();
            for (let seed = 0; seed < 80; seed++) {
                setSeed('fraction-' + seed);
                const config = {quantityProfile: {...partition.config, numberDomain: 'fractional' as const}};
                const stub = generator.generate(config), data = stub.data;
                const {columns: c, rows: r, layers: h} = data.packingBounds, n = data.partitionDenominator;
                expect(partition.candidates).toContainEqual({length: c, width: r, height: h, partitionDenominator: n});
                seen.add(JSON.stringify([c, r, h, n]));
                const equal = (value: {numerator: number; denominator: number}, numerator: number, denominator: number) =>
                    expect(BigInt(value.numerator) * BigInt(denominator)).toBe(BigInt(numerator) * BigInt(value.denominator));
                equal(data.dimensions.length, c, n); equal(data.dimensions.width, r, n); equal(data.dimensions.height, h, n);
                equal(data.baseAreaSquareUnits, c * r, n * n); equal(data.volumeCubicUnits, c * r * h, n ** 3);
                equal(data.unitCubeEdgeLength, 1, n); equal(data.unitCubeFaceAreaSquareUnits, 1, n * n); equal(data.unitCubeVolumeCubicUnits, 1, n ** 3);
                expect(data.occupiedCells).toEqual(expectedCells(c, r, h));
                expect(data.cubeCount).toBe(c * r * h);
                expect(data.countingTrace !== undefined).toBe(['packing-count', 'packing-equivalence'].includes(relationProfile));
                expect(data.countedPackingEquivalence !== undefined).toBe(relationProfile === 'packing-equivalence');
                expect(data.modeledTripleProduct !== undefined).toBe(['triple-product', 'associative-triple-product'].includes(relationProfile));
                expect(data.associativeRegrouping !== undefined).toBe(relationProfile === 'associative-triple-product');
                for (const field of ['profile', 'quantityProfile', 'numberDomain', 'relationProfile', 'labels', 'task', 'prompt', 'answer']) expect(data).not.toHaveProperty(field);
                const state = getRandomState(), next = random(); setSeed('fraction-' + seed);
                expect(generator.generate(config)).toEqual(stub); expect(getRandomState()).toBe(state); expect(random()).toBe(next);
            }
            expect(seen.size).toBe(partition.candidates.length);
    });
    it('rejects missing, invalid or impossible profiles before consuming entropy', () => {
        for (const config of [null, undefined, {}, {quantityProfile: null}, {quantityProfile: false}, {quantityProfile: {}},
            {quantityProfile: {numberDomain: 'integer', relationProfile: 'packing-count', profileId: 0}},
            {quantityProfile: {...prismQuantityProfiles[0]!.config, profileId: -1}},
            {quantityProfile: {...prismQuantityProfiles[0]!.config, numberDomain: 'decimal'}}]) {
            setSeed(129); const state = getRandomState();
            expect(() => generator.generate(config as VolumeRectangularPrismGeneratorConfig)).toThrow();
            expect(getRandomState()).toBe(state);
        }
    });
});
