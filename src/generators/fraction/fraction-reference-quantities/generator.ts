import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import type {ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import {fractionReferenceQuantity} from '../../../types/problem-guards/fraction-reference-quantities.ts';
import type {FractionReferenceQuantitiesProblem} from '../../../types/problems.ts';
import {randomInteger} from '../../ratio/helpers.ts';
import {type FractionReferenceQuantitiesGeneratorConfig, FractionReferenceQuantitiesGeneratorSchema} from './spec.ts';

const generatorId = 'fraction-reference-quantities';

export class FractionReferenceQuantitiesGenerator implements ProblemGenerator<FractionReferenceQuantitiesProblem, FractionReferenceQuantitiesGeneratorConfig> {
    readonly type = 'fraction' as const;
    readonly schema = FractionReferenceQuantitiesGeneratorSchema;

    generate(config: FractionReferenceQuantitiesGeneratorConfig): ProblemStub<FractionReferenceQuantitiesProblem> {
        validateConfigFields(generatorId, config, ['profile']);
        const {profile} = config;
        if (profile !== 'one-whole' && profile !== 'compare-whole-sizes' && profile !== 'across-wholes' && profile !== 'compare-collections') {
            throw new GeneratorValidationError(generatorId, 'Choose a supported reference whole profile.');
        }

        const acrossWholes = profile === 'across-wholes';
        const denominator = randomInteger(3, acrossWholes ? 4 : 5);
        const numerator = acrossWholes
            ? randomInteger(denominator + 1, 2 * denominator - 1)
            : randomInteger(1, denominator - 1);
        const base = {kind: 'fraction-reference-quantities', numerator, denominator} as const;
        const quantity = (partSize: number) => fractionReferenceQuantity(numerator, denominator, partSize);
        if (acrossWholes) {
            const size = randomInteger(Math.ceil(21 / denominator), Math.floor(50 / numerator));
            return {data: {...base, profile, quantities: [quantity(size)]}};
        }
        if (profile === 'compare-collections') {
            const scaleFactor = 2;
            const size = randomInteger(2, Math.floor(10 / denominator));
            return {data: {...base, profile, scaleFactor, quantities: [quantity(size), quantity(scaleFactor * size)]}};
        }

        const minimum = Math.ceil(11 / denominator);
        const maximum = Math.floor(20 / denominator);
        const size = randomInteger(minimum, maximum);
        if (profile === 'one-whole') return {data: {...base, profile, quantities: [quantity(size)]}};
        const other = randomInteger(minimum, maximum - 1);
        return {data: {...base, profile, quantities: [quantity(size), quantity(other >= size ? other + 1 : other)]}};
    }
}
