import {expect, it} from 'vitest';
import {GeneratorValidationError} from '../../../lib/errors.ts';
import {setSeed} from '../../../lib/random.ts';
import {isRationalProblemCalculationProblem} from '../../../types/problem-guards/rational-problem-calculation.ts';
import {RationalProblemCalculationsGenerator} from './generator.ts';
import {calculationProfiles} from './spec.ts';

it('requires a valid selected calculation profile and replays all supported profiles', () => {
    const generator = new RationalProblemCalculationsGenerator();
    expect(() => generator.generate({})).toThrow(GeneratorValidationError);
    expect(() => generator.generate({profile: 'calculator' as never})).toThrow(GeneratorValidationError);
    for (const [, profile] of calculationProfiles) {
        setSeed(70);
        const first = generator.generate({profile});
        expect(isRationalProblemCalculationProblem(first.data), profile).toBe(true);
        setSeed(70);
        expect(generator.generate({profile})).toEqual(first);
    }
});
