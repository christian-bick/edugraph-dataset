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
