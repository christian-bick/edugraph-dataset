import {expect, it, vi} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import * as rng from '../../../lib/random.ts';
import {isDirectProportionCovariationProblem} from '../../../types/problem-guards/direct-proportion.ts';
import {isSignedProportionalLineProblem} from '../../../types/problem-guards/grade-08-proportional-line.ts';
import {DirectProportionRelationsGenerator} from './generator.ts';

it('supplies a checked zero-offset law and all three proportional points in every frame', () => {
    const generator = new DirectProportionRelationsGenerator();
    const draw = vi.spyOn(rng, 'random');
    const contextKinds = ['constant-speed', 'rental-charge', 'item-purchase', 'constant-production'];
    try {
        for (const [family, contextKind] of contextKinds.entries()) {
            for (let slopeNumerator = 1; slopeNumerator <= 12; slopeNumerator++) {
                for (const comparisonInput of [3, 4]) {
                    const drawFrame = () => {
                        setSeed(84);
                        draw.mockReturnValueOnce((family + 0.5) / contextKinds.length)
                            .mockReturnValueOnce((slopeNumerator - 0.5) / 12)
                            .mockReturnValueOnce(comparisonInput === 3 ? 0.25 : 0.75);
                        return generator.generate({relations: 'direct-proportion'}).data;
                    };
                    const data = drawFrame();
                    expect(drawFrame()).toEqual(data);
                    expect(isDirectProportionCovariationProblem(data)).toBe(true);
                    expect(data.context.kind).toBe(contextKind);
                    expect(data.selectedRelations).toEqual([]);
                    expect(data.equation.right).toMatchObject({kind: 'binary', operation: 'multiplication',
                        left: {kind: 'number'}, right: {kind: 'variable', symbolId: data.input.symbolId}});
                    expect(data.equation.intercept).toEqual({numerator: 0, denominator: 1});
                    const {numerator, denominator} = data.equation.slope;
                    expect(2 * numerator).toBe(slopeNumerator * denominator);
                    const {originRowId, unitRowId, comparisonRowId} = data.directProportion;
                    for (const [index, input] of [0, 1, comparisonInput].entries()) {
                        const {rowId, value} = data.table[index]!;
                        expect(rowId).toBe([originRowId, unitRowId, comparisonRowId][index]);
                        const point = data.graph.tablePoints.find(candidate => candidate.rowId === rowId)!.point;
                        expect(point.x.value).toEqual({numerator: input, denominator: 1});
                        expect(point.y.value).toEqual(value.output);
                        expect(2 * value.output.numerator).toBe(input * slopeNumerator * value.output.denominator);
                    }
                    expect(data.graph.geometry.kind).toBe(contextKind === 'item-purchase'
                        ? 'discrete-points' : 'continuous-affine-segment');
                }
            }
        }
    } finally {
        draw.mockRestore();
    }
});

it('rejects missing and legacy relation profiles', () => {
    const generator = new DirectProportionRelationsGenerator();
    expect(() => generator.generate({})).toThrow('relations');
    expect(() => generator.generate({relations: 'quantitative-origin'} as never)).toThrow('direct proportion');
});

it('draws exact signed and horizontal proportional line segments', () => {
    const generator = new DirectProportionRelationsGenerator();
    const signs = new Set<number>();
    for (let seed = 0; seed < 80; seed++) {
        setSeed(seed);
        const {data} = generator.generate({relations: 'signed-proportional-line'});
        if (!isSignedProportionalLineProblem(data)) throw new Error('Expected the signed line payload');
        expect(data.rise * data.slope.denominator).toBe(data.run * data.slope.numerator);
        expect(data.run).toBeGreaterThan(0);
        signs.add(Math.sign(data.slope.numerator));
    }
    expect(signs).toEqual(new Set([-1, 0, 1]));
});
