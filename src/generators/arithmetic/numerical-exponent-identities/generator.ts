import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {NumericalExponentIdentityProblem} from '../../../types/problems.ts';
import {NumericalExponentIdentitiesGeneratorSchema, type NumericalExponentIdentitiesGeneratorConfig} from './spec.ts';

const ID = 'numerical-exponent-identities';
const pick = <T>(values: readonly T[]): T => values[Math.floor(random() * values.length)]!;
const magnitudes = [1, 2, 3, 4, 5];

function drawExponents(profile: NonNullable<NumericalExponentIdentitiesGeneratorConfig['profile']>,
    operation: NumericalExponentIdentityProblem['operation']): readonly [number, number] {
    if ((profile === 'positive' || profile === 'negative') && operation === 'quotient') {
        const second = pick(magnitudes.slice(0, -1));
        const first = pick(magnitudes.slice(second));
        return profile === 'positive' ? [first, second] : [-first, -second];
    }
    const first = pick(magnitudes);
    // Keep every exact power-of-a-power answer within safe integer arithmetic.
    const available = operation === 'power' ? magnitudes.slice(0, 3) : magnitudes;
    const second = pick(profile === 'mixed' ? available.filter(value => value !== first) : available);
    switch (profile) {
        case 'positive': return [first, second];
        case 'negative': return [-first, -second];
        case 'zero': return operation === 'quotient' || random() < 0.5 ? [first, 0] : [0, second];
        case 'mixed': return random() < 0.5 ? [first, -second] : [-first, second];
    }
}

export class NumericalExponentIdentitiesGenerator implements ProblemGenerator<NumericalExponentIdentityProblem, NumericalExponentIdentitiesGeneratorConfig> {
    type: AbstractProblem['type'] = 'arithmetic';
    schema = NumericalExponentIdentitiesGeneratorSchema;

    generate(config: NumericalExponentIdentitiesGeneratorConfig): ProblemStub<NumericalExponentIdentityProblem> {
        validateConfigFields(ID, config, ['profile']);
        const {profile} = config;
        if (profile !== 'zero' && profile !== 'positive' && profile !== 'negative' && profile !== 'mixed') {
            throw new GeneratorValidationError(ID, 'Invalid exponent profile.');
        }
        const operation = pick(['product', 'quotient', 'power'] as const);
        const base = pick([2, 3, 5]);
        const [first, second] = drawExponents(profile, operation);
        const combined = operation === 'product' ? first + second : operation === 'quotient' ? first - second : first * second;
        return {data: {kind: 'numerical-exponent-identity', operation, base, first, second, combined,
            numerator: base ** Math.max(0, combined), denominator: base ** Math.max(0, -combined)}};
    }
}
