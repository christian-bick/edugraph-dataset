import {expect, it} from 'vitest';
import {GeneratorValidationError} from '../../../lib/errors.ts';
import {setSeed} from '../../../lib/random.ts';
import {isIntegerQuotientRelationProblem} from '../../../types/problem-guards/integer-quotient-relations.ts';
import {IntegerQuotientRelationsGenerator} from './generator.ts';
import {quotientProfiles} from './spec.ts';

it('requires a supported quotient profile and replays each profile exactly', () => {
    const generator = new IntegerQuotientRelationsGenerator();
    expect(() => generator.generate({})).toThrow(GeneratorValidationError);
    expect(() => generator.generate({profile: 'zero-denominator-result' as never})).toThrow(GeneratorValidationError);
    for (const [, profile] of quotientProfiles) {
        setSeed(79);
        const first = generator.generate({profile});
        expect(isIntegerQuotientRelationProblem(first.data)).toBe(true);
        expect(first.data.relation).toBe(profile === 'relocate-sign' ? profile : 'quotient-domain');
        setSeed(79);
        expect(generator.generate({profile})).toEqual(first);
    }
});
