import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {VariableSequenceSeedsGenerator} from './generator.ts';
import {VariableSequenceSeedsGeneratorSchema} from './spec.ts';

it.each([[Area.ArithmeticSequence, 'add'], [Area.GeometricSequence, 'multiply']] as const)(
    'selects the corresponding symbolic rule from %s', (label, rule) => {
        expect(VariableSequenceSeedsGeneratorSchema.rule[1]([label])).toBe(rule);
        const generator = new VariableSequenceSeedsGenerator();
        const amounts = new Set<number>();
        for (let seed = 0; seed < 80; seed++) {
            setSeed(seed);
            const {data} = generator.generate({rule});
            expect(data).toMatchObject({variable: 'a', rule});
            expect(data.amount).toBeGreaterThanOrEqual(2);
            amounts.add(data.amount);
        }
        expect(amounts.size).toBe(8);
        expect(() => generator.generate({rule: 'subtract'} as never)).toThrow('repeated addition or multiplication');
    }
);

it('rejects an empty configuration', () => {
    expect(() => new VariableSequenceSeedsGenerator().generate({})).toThrow('Required field "rule" is missing.');
});
