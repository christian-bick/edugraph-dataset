import {expect, it} from 'vitest';
import {GeneratorValidationError} from '../../../lib/errors.ts';
import {setSeed} from '../../../lib/random.ts';
import {isRationalPropertyRelationProblem} from '../../../types/problem-guards/rational-property-relation.ts';
import {RationalPropertyRelationsGenerator} from './generator.ts';
import {propertyProfiles} from './spec.ts';

it('rejects missing and unsupported mathematical profiles', () => {
    const generator = new RationalPropertyRelationsGenerator();
    expect(() => generator.generate({})).toThrow(GeneratorValidationError);
    expect(() => generator.generate({profile: {law: 'replace-division', form: 'decimal', signed: false, divisor: undefined}}))
        .toThrow(GeneratorValidationError);
});

it('replays each exact mathematics profile independently of the view', () => {
    const generator = new RationalPropertyRelationsGenerator();
    for (const [, profile] of propertyProfiles) {
        setSeed(90);
        const sample = generator.generate({profile});
        expect(isRationalPropertyRelationProblem(sample.data)).toBe(true);
        setSeed(90);
        expect(generator.generate({profile})).toEqual(sample);
    }
});
