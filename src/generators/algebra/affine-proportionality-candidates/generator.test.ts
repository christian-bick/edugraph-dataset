import {expect, it, vi} from 'vitest';
import * as rng from '../../../lib/random.ts';
import {multiplyAffineScalars} from '../../../types/problem-guards/algebra-affine.ts';
import {isProportionalityClassificationProblem} from '../../../types/problem-guards/proportionality-classification.ts';
import {makeSignedRational} from '../../number/signed-rational-helpers.ts';
import {AffineProportionalityCandidatesGenerator} from './generator.ts';

it('provides both exact verdicts with either context at the same scale', () => {
    const generator = new AffineProportionalityCandidatesGenerator();
    const draw = vi.spyOn(rng, 'random');
    const contexts = ['rental-charge', 'constant-production'];
    const slopeNumerators = [1, 2, 3, 4, 6];
    try {
        for (const [familyIndex, context] of contexts.entries()) {
            for (const [slopeIndex, numerator] of slopeNumerators.entries()) for (const maximum of [3, 4]) {
                let expectedAxes;
                for (const [offsetIndex, offsetTicks] of [0, 0, 1, 2].entries()) {
                    rng.setSeed(84);
                    draw.mockReturnValueOnce((familyIndex + 0.5) / contexts.length)
                        .mockReturnValueOnce((slopeIndex + 0.5) / slopeNumerators.length)
                        .mockReturnValueOnce((offsetIndex + 0.5) / 4)
                        .mockReturnValueOnce(maximum === 3 ? 0.25 : 0.75);
                    const {data} = generator.generate({});
                    expect(isProportionalityClassificationProblem(data)).toBe(true);
                    expect(data.context.kind).toBe(context);
                    expect(data.equation.slope).toEqual(makeSignedRational(numerator, 2));
                    expect(data.equation.intercept).toEqual(makeSignedRational(numerator * offsetTicks, 4));
                    expect(data.table.map(row => row.value.input)).toEqual([0, 1, maximum].map(input => ({numerator: input, denominator: 1})));
                    expect(data.graph.geometry.kind).toBe('continuous-affine-segment');
                    expectedAxes ??= data.graph.axes;
                    expect(data.graph.axes).toEqual(expectedAxes);
                    const {kind, ratioChecks} = data.proportionClassification;
                    expect(kind).toBe(offsetTicks === 0 ? 'constant-ratio' : 'different-ratios');
                    for (const {rowId, ratio} of ratioChecks) {
                        const {input, output} = data.table.find(row => row.rowId === rowId)!.value;
                        expect(multiplyAffineScalars(ratio, input)).toEqual(output);
                    }
                }
            }
        }
    } finally { draw.mockRestore(); }
});

it('preserves deterministic seeded draws and validates configuration before drawing', () => {
    const generator = new AffineProportionalityCandidatesGenerator();
    rng.setSeed(31);
    const first = generator.generate({});
    rng.setSeed(31);
    expect(generator.generate({})).toEqual(first);
    const draw = vi.spyOn(rng, 'random');
    try {
        expect(() => generator.generate(null as never)).toThrow('Configuration object');
        expect(draw).not.toHaveBeenCalled();
    } finally { draw.mockRestore(); }
});
