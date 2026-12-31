import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {calculateExactBinaryValue} from '../../../types/problem-guards/exact-numeric-calculation.ts';
import {isRationalInverseRelation, undoRationalOperation} from '../../../types/problem-guards/rational-inverse-relation.ts';
import {RationalInverseRelationsGenerator} from './generator.ts';

it.each(['addition', 'multiplication'] as const)('draws exact reversible proper fractions for %s', operation => {
    const generator = new RationalInverseRelationsGenerator();
    const inputs = new Set<string>();
    for (let seed = 0; seed < 100; seed++) {
        setSeed(seed);
        const {data} = generator.generate({operation});
        inputs.add(JSON.stringify(data.input));
        expect(isRationalInverseRelation(data)).toBe(true);
        for (const {numerator, denominator} of [data.input, data.operand, data.result]) {
            expect(Math.abs(numerator)).toBeLessThan(denominator);
            expect(numerator).not.toBe(0);
        }
        expect(calculateExactBinaryValue(undoRationalOperation[operation], data.result, data.operand)).toEqual(data.input);
    }
    expect(inputs.size).toBe(6);
});

it('rejects missing operation and forged results', () => {
    const generator = new RationalInverseRelationsGenerator();
    expect(() => generator.generate({})).toThrow('Required field "operation"');
    expect(() => generator.generate({operation: 'division'} as never)).toThrow('exact inverse');
    const {data} = generator.generate({operation: 'addition'});
    expect(isRationalInverseRelation({...data, result: data.input})).toBe(false);
    expect(isRationalInverseRelation({...data, operand: {numerator: 0, denominator: 1}})).toBe(false);
});
