import {expect, it, vi} from 'vitest';
import {createCanonicalNumericRange, hasCanonicalRangeWitness} from '../../../lib/canonical-numeric-range.ts';
import * as rng from '../../../lib/random.ts';
import {isRationalLineRelationProblem} from '../../../types/problem-guards/rational-line-relations.ts';
import type {SignedRational} from '../../../types/problems.ts';
import {RationalLineRelationsGenerator} from './generator.ts';

const valueOf = (value: SignedRational) => value.numerator / value.denominator;
const canonicalRange = createCanonicalNumericRange(5);

it.each([['directed-sum', 56], ['subtract-as-inverse', 50]] as const)(
    'samples every bounded signed %s frame with exact displacement or inverse evidence', (relation, size) => {
        const generator = new RationalLineRelationsGenerator();
        const expected = new Set<string>();
        for (const denominator of [2, 3]) for (let start = -4; start <= 4; start++) for (let operand = -4; operand <= 4; operand++) {
            const end = relation === 'directed-sum' ? start + operand : start - operand;
            const questionShowsNegativeFraction = start < 0 && start % denominator !== 0
                || operand < 0 && operand % denominator !== 0;
            if (operand !== 0 && questionShowsNegativeFraction && end >= -4 && end <= 4) {
                expected.add([denominator, start, operand, end].join(':'));
            }
        }
        expect(expected.size).toBe(size);

        const seen = new Set<string>(), operandSigns = new Set<number>();
        const draw = vi.spyOn(rng, 'random');
        try {
            for (let index = 0; index < size; index++) {
                draw.mockClear().mockReturnValueOnce((index + 0.5) / size);
                const {data} = generator.generate({relation});
                expect(draw).toHaveBeenCalledTimes(1);
                expect(isRationalLineRelationProblem(data)).toBe(true);
                expect(data.axis.ticks[data.axis.zeroIndex]).toEqual({numerator: 0, denominator: 1});
                expect(data.axis.ticks).toHaveLength(9);
                const denominator = data.axis.step.denominator;
                const operand = data.relation === 'directed-sum' ? data.displacement : data.subtrahend;
                const witness = data.relation === 'directed-sum' ? data.magnitude : data.inverse;
                const operandTick = operand.numerator * denominator / operand.denominator;
                const witnessTick = witness.numerator * denominator / witness.denominator;
                const start = data.start.tickIndex - data.axis.zeroIndex;
                const end = data.end.tickIndex - data.axis.zeroIndex;
                expect(witnessTick).toBe(data.relation === 'directed-sum' ? Math.abs(operandTick) : -operandTick);
                if (data.relation === 'directed-sum') expect(end).toBe(start + operandTick);
                else expect(end).toBe(start + witnessTick);
                expect(hasCanonicalRangeWitness([...data.axis.ticks, operand, witness].map(valueOf), canonicalRange)).toBe(true);
                const key = [denominator, start, operandTick, end].join(':');
                expect(seen.has(key)).toBe(false);
                seen.add(key);
                operandSigns.add(Math.sign(operandTick));
            }
        } finally {
            draw.mockRestore();
        }
        expect(seen).toEqual(expected);
        expect(operandSigns).toEqual(new Set([-1, 1]));
    }
);
