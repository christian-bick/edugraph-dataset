import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import generator from './generator.ts';
it.each(['study-types', 'association', 'randomization'] as const)('supplies design and case evidence for %s', focus => {
    const designPairs = new Set<string>(),
        claims = new Set<string>();
    for (let seed = 0; seed < 64; seed++) {
        setSeed(seed);
        const {data} = generator.generate({focus});
        expect(
            data.cases.some(
                s =>
                    s.purpose === 'population-description' &&
                    s.measurement === 'questionnaire' &&
                    s.assignment === 'recorded-exposure'
            )
        ).toBe(true);
        expect(
            data.cases.some(
                s => s.selection === 'volunteers' && s.assignment === 'balanced-lottery' && s.measurement === 'questionnaire'
            )
        ).toBe(true);
        for (const s of data.cases) {
            designPairs.add(s.selection + s.assignment);
            claims.add(s.reportedClaim);
            const [a, b] = s.groupSizes,
                [x, y] = s.successes;
            expect(x > 0 && x < a && y > 0 && y < b).toBe(true);
            expect(s.higherGroup).toBe(x / a > y / b ? 0 : 1);
            if (s.assignment === 'balanced-lottery') expect(a).toBe(b);
        }
        setSeed(seed);
        expect(generator.generate({focus}).data).toEqual(data);
    }
    expect(designPairs.size).toBe(4);
    expect(claims.size).toBe(2);
});
it('rejects a missing or unknown focus', () => {
    for (const cfg of [{}, {focus: 'other'}]) expect(() => generator.generate(cfg as never)).toThrow();
});
