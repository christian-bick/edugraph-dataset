import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {ProblemGenerator} from '../../../types/ml-engine.ts';
import type {TrigonometricIdentityProblem} from '../../../types/trigonometric-identity-problems.ts';
import {TrigonometricIdentityRelationsGeneratorSchema, type TrigonometricIdentityRelationsGeneratorConfig} from './spec.ts';

const pick = <T>(values: readonly T[]): T => values[Math.floor(random() * values.length)]!;
const triples = [[3, 4, 5], [5, 12, 13], [7, 24, 25], [8, 15, 17]] as const;

export class TrigonometricIdentityRelationsGenerator implements ProblemGenerator<TrigonometricIdentityProblem, TrigonometricIdentityRelationsGeneratorConfig> {
    type = 'shape' as const;
    schema = TrigonometricIdentityRelationsGeneratorSchema;

    generate(config: TrigonometricIdentityRelationsGeneratorConfig) {
        validateConfigFields('trigonometric-identity-relations', config, ['profile']);
        const {profile} = config;
        if (!profile) throw new GeneratorValidationError('trigonometric-identity-relations', 'Choose the identity profile.');
        let data: TrigonometricIdentityProblem;
        if (profile === 'pythagorean-proof') {
            data = {kind: profile, referenceTwelfths: pick([2, 4, 8, 10, 14, 16, 20, 22])};
        } else if (profile === 'recover' || profile === 'recover-with-tangent') {
            const [a, b, hypotenuse] = pick(triples);
            const quadrant = pick([1, 2, 3, 4] as const);
            const flip = random() < 0.5;
            const includeTangent = profile === 'recover-with-tangent';
            const given = includeTangent ? pick(['sine', 'cosine', 'tangent'] as const) : pick(['sine', 'cosine'] as const);
            data = {kind: 'recover', quadrant, given, includeTangent, hypotenuse,
                sineNumerator: (quadrant > 2 ? -1 : 1) * (flip ? a : b),
                cosineNumerator: (quadrant === 2 || quadrant === 3 ? -1 : 1) * (flip ? b : a)};
        } else {
            data = {kind: 'addition', fn: profile, secondTwelfths: pick([2, 4] as const), sign: pick([-1, 1] as const)};
        }
        return {data};
    }
}
