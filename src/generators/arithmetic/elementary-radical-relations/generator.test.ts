import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {ElementaryRadicalRelationsGenerator} from './generator.ts';

it('produces the exact mathematical witnesses across selectable profiles', () => {
    const generator = new ElementaryRadicalRelationsGenerator();
    for (let seed = 0; seed < 30; seed++) {
        setSeed(seed);
        for (const domain of ['zero', 'negative-cube', 'positive-power', 'small-square'] as const) {
            const evaluation = generator.generate({domain}).data;
            expect(evaluation.kind).toBe('perfect-power-root');
            if (evaluation.kind === 'perfect-power-root') {
                expect(evaluation.value ** evaluation.index).toBe(evaluation.radicand);
                expect(Math.abs(evaluation.radicand) === 16).toBe(domain === 'small-square');
                if (evaluation.index === 2) expect(evaluation.value).toBeGreaterThanOrEqual(0);
                expect(Math.sign(evaluation.value)).toBe(domain === 'zero' ? 0 : domain === 'negative-cube' ? -1 : 1);
            }
        }
        const equation = generator.generate({domain: 'rational-equations'}).data;
        expect(equation.kind).toBe('power-equation');
        if (equation.kind === 'power-equation') expect(equation.numerator / equation.denominator).toBeGreaterThan(0);
    }
});

it('covers principal square roots and all cube-root signs with exact defining powers', () => {
    const generator = new ElementaryRadicalRelationsGenerator();
    const cases = new Set<string>();
    const values = new Set<string>();
    for (const domain of ['zero', 'negative-cube', 'small-square', 'positive-power', 'large-positive-power', 'large-negative-cube'] as const) {
        for (let seed = 0; seed < 90; seed++) {
            setSeed(seed);
            const {data} = generator.generate({domain});
            setSeed(seed);
            expect(generator.generate({domain}).data).toEqual(data);
            expect(data.kind).toBe('perfect-power-root');
            if (data.kind !== 'perfect-power-root') throw new Error('Expected an exact radical.');
            expect(data.value ** data.index).toBe(data.radicand);
            if (data.index === 2) expect(data.value).toBeGreaterThanOrEqual(0);
            if (domain === 'large-positive-power' || domain === 'large-negative-cube') {
                expect(Math.abs(data.radicand)).toBeGreaterThan(120);
                expect(Math.abs(data.radicand)).toBeLessThan(1000);
                expect(Math.sign(data.value)).toBe(domain === 'large-positive-power' ? 1 : -1);
            }
            cases.add(`${data.index}/${Math.sign(data.value)}`);
            values.add(`${data.index}/${data.radicand}`);
        }
    }
    expect(cases).toEqual(new Set(['2/0', '2/1', '3/-1', '3/0', '3/1']));
    expect(values.size).toBeGreaterThan(25);
});
