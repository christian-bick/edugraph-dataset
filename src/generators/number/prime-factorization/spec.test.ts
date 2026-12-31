import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {extractConfig} from '../../../lib/utils.ts';
import {PrimeFactorizationGeneratorSchema, spec} from './spec.ts';

it('provides an exact factorization into primes', () => {
    expect(spec.generalLabels).toContain(Area.Factorization);
    expect(spec.generalLabels).toContain(Area.PrimeNumbers);
    expect(extractConfig(PrimeFactorizationGeneratorSchema, [Area.Factorization, Area.PrimeNumbers]).config).toEqual({});
});
