import {expect, it, vi} from 'vitest';
import * as rng from '../../../lib/random.ts';
import {isProportionalityClassificationProblem} from '../../../types/problem-guards/proportionality-classification.ts';
import type {RationalCoordinatePoint, SignedRational} from '../../../types/problems.ts';
import {ProportionalityCandidatesGenerator} from './generator.ts';

const value = ({numerator, denominator}: SignedRational): number => numerator / denominator;
const coordinates = ({x, y}: RationalCoordinatePoint): [number, number] => [value(x.value), value(y.value)];

it('gives both verdicts under each fixed axis frame and verifies the displayed ratios', () => {
    const coefficients = [1, 2, 3];
    const endpoints = [1, 1.5];
    const generator = new ProportionalityCandidatesGenerator();
    const draw = vi.spyOn(rng, 'random');
    try {
        for (const [coefficientIndex, coefficient] of coefficients.entries()) {
            for (const [endpointIndex, endpoint] of endpoints.entries()) for (const exponent of [1, 2] as const) {
                draw.mockClear()
                    .mockReturnValueOnce((coefficientIndex + 0.5) / coefficients.length)
                    .mockReturnValueOnce((endpointIndex + 0.5) / endpoints.length)
                    .mockReturnValueOnce(exponent === 1 ? 0.25 : 0.75);
                const {data} = generator.generate({});
                expect(isProportionalityClassificationProblem(data)).toBe(true);
                expect(draw).toHaveBeenCalledTimes(3);
                expect(data.exponent).toBe(exponent);
                expect(data.coefficient).toEqual({numerator: coefficient, denominator: 1});
                expect(data.axes.x.ticks.map(value)).toEqual(Array.from({length: 4 * endpoint + 1}, (_, tick) => tick / 4));
                expect(data.axes.y.ticks.map(value)).toEqual(
                    Array.from({length: (2 * endpoint) ** 2 + 1}, (_, tick) => tick * coefficient / 4)
                );
                expect(data.table.map(row => coordinates(row.point))).toEqual([
                    [0, 0], [0.5, coefficient * 0.5 ** exponent], [endpoint, coefficient * endpoint ** exponent]
                ]);
                expect(data.curve.start).toEqual(data.table[0].point);
                expect(coordinates(data.curve.control)).toEqual([endpoint / 2, exponent === 1 ? endpoint * coefficient / 2 : 0]);
                expect(data.curve.end).toEqual(data.table[2].point);
                const proof = data.proportionClassification;
                expect(proof.kind).toBe(exponent === 1 ? 'constant-ratio' : 'different-ratios');
                expect(proof.ratioChecks.map(check => check.rowId)).toEqual(data.table.slice(1).map(row => row.rowId));
                const ratios = data.table.slice(1).map(({point}) => {
                    const [input, output] = coordinates(point);
                    return output / input;
                });
                expect(proof.ratioChecks.map(check => value(check.ratio))).toEqual(ratios);
                expect(ratios[0] === ratios[1]).toBe(exponent === 1);
            }
        }
    } finally { draw.mockRestore(); }
});
