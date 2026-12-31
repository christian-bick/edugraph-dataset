import {expect, it} from 'vitest';
import {GeneratorValidationError} from '../../../lib/errors.ts';
import {setSeed} from '../../../lib/random.ts';
import {isArithmeticInverseCheckProblem} from '../../../types/problem-guards/arithmetic-inverse-check.ts';
import {ArithmeticInverseChecksGenerator} from './generator.ts';

const generator = new ArithmeticInverseChecksGenerator();

it.each([
    ['additive', ['addition', 'subtraction']],
    ['multiplicative', ['multiplication', 'division']]
] as const)('draws and replays both directions and truth values in the %s family', (profile, operations) => {
    const seen = new Set<string>();
    for (let seed = 0; seed < 100; seed++) {
        setSeed(seed);
        const first = generator.generate({profile});
        setSeed(seed);
        expect(generator.generate({profile})).toEqual(first);
        const {data} = first;
        expect(isArithmeticInverseCheckProblem(data)).toBe(true);
        seen.add(data.operation + ' ' + Math.sign(data.inverse.result - data.operands[0]));
    }
    expect(seen).toEqual(new Set(operations.flatMap(operation => [-1, 0, 1].map(sign => operation + ' ' + sign))));
});

it('requires a valid family', () => {
    expect(() => generator.generate({})).toThrow(GeneratorValidationError);
    expect(() => generator.generate({profile: 'mixed' as 'additive'})).toThrow(GeneratorValidationError);
});
