import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {ProblemGenerator} from '../../../types/ml-engine.ts';
import type {ComplexConjugateProblem} from '../../../types/problems.ts';
import {ComplexConjugateRelationsGeneratorSchema, type ComplexConjugateRelationsGeneratorConfig} from './spec.ts';

const integer = (low: number, high: number): number => low + Math.floor(random() * (high - low + 1));
const nonzero = [-6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6] as const;

export class ComplexConjugateRelationsGenerator implements ProblemGenerator<ComplexConjugateProblem, ComplexConjugateRelationsGeneratorConfig> {
    type = 'arithmetic' as const;
    schema = ComplexConjugateRelationsGeneratorSchema;

    generate(config: ComplexConjugateRelationsGeneratorConfig) {
        validateConfigFields('complex-conjugate-relations', config, ['operation']);
        const {operation} = config;
        if (!operation) throw new GeneratorValidationError('complex-conjugate-relations', 'Choose a conjugate operation.');
        const real = integer(-6, 6), imaginary = operation === 'quotient' ? nonzero[integer(0, nonzero.length - 1)]! : integer(-6, 6);
        const number = {real, imaginary};
        const conjugate = {real, imaginary: -imaginary || 0};
        const dividend = {real: integer(-7, 7), imaginary: nonzero[integer(0, nonzero.length - 1)]!};
        const adjustedDividend = {
            real: dividend.real * real + dividend.imaginary * imaginary,
            imaginary: dividend.imaginary * real - dividend.real * imaginary
        };
        return {data: {operation, number, conjugate, dividend, adjustedDividend, modulusSquared: real * real + imaginary * imaginary}};
    }
}

export default new ComplexConjugateRelationsGenerator();
