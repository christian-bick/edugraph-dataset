import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {ComplexPolynomialIdentityProblem} from '../../../types/problems.ts';
import {complexIdentityFamilies, complexPolynomialIdentity} from '../../../types/problem-guards/complex-polynomial-identity.ts';
import {ComplexPolynomialIdentityRelationsGeneratorSchema, type ComplexPolynomialIdentityRelationsGeneratorConfig as Config} from './spec.ts';

const id = 'complex-polynomial-identity-relations';
const choose = <T>(values: readonly T[]): T => values[Math.floor(random() * values.length)]!;
export class ComplexPolynomialIdentityRelationsGenerator implements ProblemGenerator<ComplexPolynomialIdentityProblem, Config> {
    type: AbstractProblem['type'] = 'arithmetic';
    schema = ComplexPolynomialIdentityRelationsGeneratorSchema;

    generate(config: Config): ProblemStub<ComplexPolynomialIdentityProblem> {
        validateConfigFields(id, config, ['relation']);
        const family = config.relation === 'complete-factorization' ? choose(complexIdentityFamilies) : config.relation;
        if (!family || !complexIdentityFamilies.includes(family)) throw new GeneratorValidationError(id, 'Choose a supported polynomial identity.');
        // Cubes use even imaginary parts so the complete roots have integral √3 and i coefficients.
        const b = family === 'sum-of-cubes' ? choose([-4, -2, 2, 4]) : choose([-3, -2, -1, 1, 2, 3]);
        const shift = choose([-2, -1, 0, 0, 1, 2]);
        const leading = choose([-2, -1, 1, 1, 2, 3]);
        return {data: complexPolynomialIdentity(family, shift, b, leading)};
    }
}
export default new ComplexPolynomialIdentityRelationsGenerator();
