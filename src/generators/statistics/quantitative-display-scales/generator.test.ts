import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import generator from './generator.ts';
import type {QuantitativeDisplayScalesGeneratorConfig} from './spec.ts';

it.each(['bar-graph', 'coordinate-axis'] as const)('generates usable alternative scales for each %s', display => {
    const referenceSigns = new Set<number>();
    const answerRanks = new Set<number>();
    for (let seed = 0; seed < 100; seed++) {
        setSeed(seed);
        for (const feature of ['increment', 'reference'] as const) {
            const p = generator.generate({display, feature}).data;
            const marks = p.data.map(d => d.value);
            expect(p.display).toBe(display);
            expect(p.feature).toBe(feature);
            expect(p.quantity.length).toBeGreaterThan(0);
            expect(p.unit.length).toBeGreaterThan(0);
            expect(new Set(p.data.map(d => d.name)).size).toBe(3);
            expect(new Set(marks).size).toBe(3);
            expect(p.increment).toBeGreaterThan(0);
            expect(p.alternateIncrement).toBeGreaterThan(p.increment);
            expect(Number.isInteger(p.intervals)).toBe(true);

            const choices = [...p.incrementChoices].sort((a, b) => a - b);
            const fits = choices.filter(increment => marks.every(value =>
                value >= p.reference && value <= p.reference + increment * p.intervals));
            expect(new Set(choices).size).toBe(choices.length);
            expect(fits[0]).toBe(p.increment);
            expect(fits).toContain(p.alternateIncrement);
            expect(fits.length).toBeLessThan(choices.length);
            answerRanks.add(choices.indexOf(p.increment));

            expect(p.referenceChoices).toContain(p.reference);
            expect(new Set(p.referenceChoices).size).toBe(p.referenceChoices.length);
            for (const baseline of p.referenceChoices) {
                for (const value of marks) {
                    expect(value).toBeGreaterThanOrEqual(baseline);
                    expect(value).toBeLessThanOrEqual(baseline + p.intervals * p.increment);
                }
            }
            referenceSigns.add(Math.sign(p.reference));
            if (display === 'bar-graph') {
                expect(p.reference).toBe(0);
                expect(marks.every(value => Number.isInteger(value) && value > 0)).toBe(true);
            } else {
                expect(marks[0]).toBe(p.reference);
                expect(marks[1]).toBeGreaterThan(marks[0]!);
                expect(marks[2]).toBeGreaterThan(marks[1]!);
            }
        }
    }
    expect(referenceSigns).toEqual(new Set(display === 'bar-graph' ? [0] : [-1, 1]));
    expect(answerRanks.size).toBe(2);
});

it('replays a seeded scale problem', () => {
    const config = {display: 'coordinate-axis', feature: 'reference'} as const;
    setSeed(349);
    const first = generator.generate(config);
    setSeed(349);
    expect(generator.generate(config)).toEqual(first);
});

it('rejects missing or unsupported display and feature choices', () => {
    expect(() => generator.generate({})).toThrow('display');
    expect(() => generator.generate({display: 'bar-graph'})).toThrow('feature');
    const invalid = (display: string, feature: string) => ({display, feature}) as QuantitativeDisplayScalesGeneratorConfig;
    expect(() => generator.generate(invalid('histogram', 'increment'))).toThrow('frequency bar graph');
    expect(() => generator.generate(invalid('bar-graph', 'area'))).toThrow('reference value');
});
