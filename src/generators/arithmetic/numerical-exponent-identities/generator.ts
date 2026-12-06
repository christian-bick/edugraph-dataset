import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {NumericalExponentIdentityProblem} from '../../../types/problems.ts';
import {NumericalExponentIdentitiesGeneratorSchema, type NumericalExponentIdentitiesGeneratorConfig} from './spec.ts';

const ID = 'numerical-exponent-identities';
const pick = <T>(values: readonly T[]): T => values[Math.floor(random() * values.length)]!;

export class NumericalExponentIdentitiesGenerator implements ProblemGenerator<NumericalExponentIdentityProblem, NumericalExponentIdentitiesGeneratorConfig> {
    type: AbstractProblem['type'] = 'arithmetic';
    schema = NumericalExponentIdentitiesGeneratorSchema;

    generate(config: NumericalExponentIdentitiesGeneratorConfig): ProblemStub<NumericalExponentIdentityProblem> {
        validateConfigFields(ID, config, ['profile']);
        const {profile} = config;
        if (profile !== 'any' && profile !== 'positive' && profile !== 'negative') throw new GeneratorValidationError(ID, 'Invalid exponent profile.');
        const operation = pick(['product', 'quotient', 'power'] as const);
        const base = pick([2, 3, 5]);
        const magnitude = pick([2, 3]);
        const first = profile === 'positive' ? magnitude : profile === 'negative' ? -magnitude : pick([1, 2]);
        const second = profile === 'positive' ? 1 : profile === 'negative' ? -1 : 0;
        const combined = operation === 'product' ? first + second : operation === 'quotient' ? first - second : first * second;
        return {data: {kind: 'numerical-exponent-identity', operation, base, first, second, combined,
            numerator: base ** Math.max(0, combined), denominator: base ** Math.max(0, -combined)}};
    }
}
