import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import {coefficientNames, quadraticSpecialization, squareEquivalences} from '../../../types/problem-guards/quadratic-equation.ts';
import type {QuadraticEquationProblem} from '../../../types/problems.ts';
import {pick, randomInteger} from '../../ratio/helpers.ts';
import {QuadraticEquationsGeneratorSchema, type QuadraticEquationsGeneratorConfig} from './spec.ts';

type Frame = readonly [a: number, b: number, c: number];
const nonreal = [[2, -8, 26], [2, 2, 3], [3, 0, 6], [3, 4, 5]] as const;
const irrational = [[2, 3, -1], [3, 1, -1], [2, 1, -2], [4, 3, -2]] as const;
const varied = [...nonreal, ...irrational, [1, -4, 4], [3, 6, 3], [1, 0, -9], [2, 3, 1]] as const;
const realCountCases: readonly (readonly Frame[])[] = [
    nonreal, [[1, -4, 4], [3, 6, 3]], [...irrational, [1, 0, -9], [2, 3, 1]]
];

/** Translation t→t−h and nonzero scaling preserve degree and discriminant sign. */
function transform([a, b, c]: Frame, requireLinearTerm = false): Frame {
    const h = pick([-3, -2, -1, 0, 1, 2, 3].filter(h => !requireLinearTerm || b !== 2 * a * h));
    const scale = pick([-3, -2, -1, 1, 2, 3]);
    return [scale * a, scale * (b - 2 * a * h) || 0, scale * (c - b * h + a * h * h) || 0];
}

function frameFor(relation: NonNullable<QuadraticEquationsGeneratorConfig['relation']>): {
    coefficients: Frame; givenForm: QuadraticEquationProblem['givenForm'];
} {
    if (relation === 'recognizable-square') {
        const n = randomInteger(1, 9);
        return {coefficients: [1, 0, -(n * n)], givenForm: 'bare-square'};
    }
    if (relation === 'isolated-square' || relation === 'even-normalized-linear') {
        const a = pick([-3, -2, 2, 3]), h = pick([-4, -3, -2, -1, 1, 2, 3, 4]);
        const rhs = relation === 'isolated-square' ? Math.sign(a) * pick([3, 7, 9, 12, 16, 20]) : a * pick([2, 3, 5, 6, 7]);
        return {coefficients: [a, -2 * a * h, a * h * h - rhs],
            givenForm: relation === 'isolated-square' ? 'scaled-square' : 'expanded'};
    }
    if (relation === 'factorable' || relation === 'function-product') {
        const a = pick([-3, -2, -1, 1, 2, 3]), r = randomInteger(-5, 5), s = randomInteger(-5, 5);
        return {coefficients: [a, -a * (r + s) || 0, a * r * s || 0],
            givenForm: relation === 'factorable' && r !== 0 && s !== 0 && pick([true, false]) ? 'grouped-products' : 'expanded'};
    }
    if (relation === 'negative-discriminant') return {coefficients: transform(pick(nonreal)), givenForm: 'expanded'};
    if (relation === 'nonsquare-discriminant') return {coefficients: transform(pick(irrational)), givenForm: 'expanded'};
    if (relation === 'real-solution-count') return {coefficients: transform(pick(pick(realCountCases)), true), givenForm: 'expanded'};
    if (relation === 'square-equivalence' || relation === 'discriminant-sign' || relation === 'general-parameters'
        || relation === 'complex-factorization-theorem' || relation === 'function-vertex') {
        return {coefficients: transform(pick(varied), relation === 'square-equivalence' || relation === 'function-vertex'), givenForm: 'expanded'};
    }
    throw new GeneratorValidationError('quadratic-equations', 'Expected a supported quadratic relation.');
}

export class QuadraticEquationsGenerator implements ProblemGenerator<QuadraticEquationProblem, QuadraticEquationsGeneratorConfig> {
    type: AbstractProblem['type'] = 'arithmetic';
    schema = QuadraticEquationsGeneratorSchema;

    generate(config: QuadraticEquationsGeneratorConfig): ProblemStub<QuadraticEquationProblem> {
        validateConfigFields('quadratic-equations', config, ['relation']);
        const {coefficients, givenForm} = frameFor(config.relation!);
        const right = config.relation === 'function-product' ? 'linear-product' : config.relation === 'function-vertex' ? 'vertex-form' : null;
        const specialization = quadraticSpecialization(...coefficients);
        const {discriminant} = specialization;
        const distinctCount = discriminant < 0 ? 0 : discriminant === 0 ? 1 : 2;
        return {data: {...specialization, givenForm, symbol: pick(['x', 't', 'u'] as const),
            ...(right ? {functionIdentity: {domain: 'real' as const, left: 'expanded' as const, right}} : {}),
            ...(config.relation === 'real-solution-count' ? {realSolutionSet: {domain: 'real' as const, distinctCount}} : {}),
            general: {field: 'complex', coefficients: pick(coefficientNames), leadingNonzero: true,
                squareRootSymbol: config.relation === 'general-parameters' || config.relation === 'complex-factorization-theorem'
                    ? 'w' : pick(['w', 's'] as const), equivalences: squareEquivalences,
                multiplicities: {zeroDiscriminant: 2, nonzeroDiscriminant: 1}}}};
    }
}
export default new QuadraticEquationsGenerator();
