import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AffineEquationExpression as Expr, AffineEquationReduction, AffineEquationSyntax, AffineEquationTerm} from '../../../types/equations-and-slope.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import {addAffineScalars as add, divideAffineScalars as divide, multiplyAffineScalars as multiply} from '../../../types/problem-guards/algebra-affine.ts';
import {affineCoefficients, affineEquationDomain, affineEquationNotation, affineEquationStatement, affineEquationVariable} from '../../../types/problem-guards/single-variable-affine-equation.ts';
import type {SignedRational, SingleVariableAffineProblem} from '../../../types/problems.ts';
import {makeSignedRational as q, negateSignedRational as negate} from '../../number/signed-rational-helpers.ts';
import {buildStatementAssignmentCheck} from '../algebra-statement-core-helpers.ts';
import {SingleVariableAffineEquationsGeneratorSchema, type SingleVariableAffineEquationsGeneratorConfig as Config} from './spec.ts';

const id = 'single-variable-affine-equations';
const z = q(0, 1);
const q1 = q(1, 1);
const pick = <T>(values: readonly T[]): T => values[Math.floor(random() * values.length)]!;
const variable = (coefficient: SignedRational): AffineEquationTerm => ({kind: 'variable', coefficient});
const constant = (coefficient: SignedRational): AffineEquationTerm => ({kind: 'constant', coefficient});
const sum = (first: Expr, second: Expr, ...rest: Expr[]): Expr => ({kind: 'sum', terms: [first, second, ...rest]});
const difference = (a: SignedRational, b: SignedRational) => add(a, negate(b));
const linear = (a: SignedRational, b: SignedRational): Expr => sum(variable(a), constant(b));
const simplified = (a: SignedRational, b: SignedRational): Expr => a.numerator === 0 ? constant(b) : b.numerator === 0 ? variable(a) : linear(a, b);
const baseCoefficients = [-5, -4, -3, -2, 2, 3, 4, 5];

function expand(expression: Expr): AffineEquationTerm[] {
    switch (expression.kind) {
        case 'constant':
        case 'variable': return [expression];
        case 'product': return expand(expression.expression).map(term => ({...term, coefficient: multiply(expression.factor, term.coefficient)}));
        case 'sum': return expression.terms.flatMap(expand);
    }
}

function drawClassificationEquation(both: boolean): AffineEquationSyntax {
    const factor = pick([2, 3, 4]);
    const innerCoefficient = pick([-3, -2, -1, 1, 2, 3]);
    const innerConstant = pick([-3, -2, -1, 1, 2, 3]);
    const outcome = pick(['one', 'none', 'all'] as const);
    const outerConstant = !both && outcome === 'all'
        ? -factor * innerConstant
        : Math.sign(innerConstant) * pick([1, 2, 3]);
    const a = factor * innerCoefficient;
    const b = factor * innerConstant + outerConstant;
    const left = sum({kind: 'product', factor: q(factor, 1), expression: linear(q(innerCoefficient, 1), q(innerConstant, 1))},
        constant(q(outerConstant, 1)));
    if (!both) return {left, right: outcome === 'one' ? constant(q(pick(baseCoefficients), 1)) : variable(q(a, 1))};

    const c = outcome === 'one' ? a + Math.sign(a) * pick([1, 2, 3]) : a;
    const d = outcome === 'all' ? b : b + Math.sign(b) * pick([1, 2, 3]);
    return {left, right: linear(q(c, 1), q(d, 1))};
}

/** A nonunit pivot makes division and its nonzero condition visible in the argument. */
function drawReasoningEquation(both: boolean): AffineEquationSyntax {
    const pivot = pick(baseCoefficients);
    const root = pick(baseCoefficients);
    const b = Math.sign(pivot * root) * pick([1, 2, 3]);
    const c = both ? Math.sign(pivot) * pick([1, 2, 3]) : 0;
    const d = q(pivot * root + b, 1);
    return {left: linear(q(pivot + c, 1), q(b, 1)), right: both ? linear(q(c, 1), d) : constant(d)};
}

function buildEquation(config: Config): AffineEquationSyntax {
    if (config.profile === 'classify') return drawClassificationEquation(config.shape === 'both');
    const outcome = config.profile === 'solve' ? 'one' : pick(['one', 'none', 'all'] as const);
    const denominator = () => config.profile === 'solve' ? pick([2, 3, 4, 5]) : 1;
    const both = config.shape === 'both' || (config.shape === 'unrestricted' && pick([false, true]));
    const leftCoefficient = q(outcome !== 'one' && !both ? 1 : pick(baseCoefficients), denominator());
    const increment = q(pick([-3, -2, 2, 3]), denominator());
    const rightCoefficient = outcome === 'one'
        ? both ? add(leftCoefficient, increment).numerator !== 0
            ? add(leftCoefficient, increment) : negate(leftCoefficient)
            : z
        : leftCoefficient;
    const leftConstant = outcome === 'all' && !both ? z : q(pick(baseCoefficients), denominator());
    const rightConstant = both && outcome === 'all' ? leftConstant
        : both && outcome === 'none' ? add(leftConstant, increment)
        : both || outcome === 'one' ? q(pick(baseCoefficients), denominator()) : z;
    const right = both ? linear(rightCoefficient, rightConstant) : simplified(rightCoefficient, rightConstant);
    const distributing = config.rewrite === 'distribute' || config.rewrite === 'both';
    const collecting = config.rewrite === 'collect' || config.rewrite === 'both';
    const split = leftCoefficient.numerator === leftCoefficient.denominator ? q(2, 1) : q1;
    const other = difference(leftCoefficient, split);
    const before = collecting ? sum(variable(split), variable(other), constant(leftConstant))
        : linear(leftCoefficient, leftConstant);
    if (!distributing) return {left: before, right};
    const half = q(1, 2);
    const inner = collecting
        ? sum(variable(multiply(split, half)), variable(multiply(other, half)), constant(multiply(leftConstant, half)))
        : linear(multiply(leftCoefficient, half), multiply(leftConstant, half));
    return {left: {kind: 'product', factor: q(2, 1), expression: inner}, right};
}

export class SingleVariableAffineEquationsGenerator implements ProblemGenerator<SingleVariableAffineProblem, Config> {
    type: AbstractProblem['type'] = 'arithmetic';
    schema = SingleVariableAffineEquationsGeneratorSchema;

    generate(config: Config): ProblemStub<SingleVariableAffineProblem> {
        validateConfigFields(id, config, ['profile', 'shape', 'rewrite']);
        const {rewrite} = config;
        const reasoning = config.profile === 'reason';
        const profile = config.profile === 'reason' ? 'solve' : config.profile;
        if ((profile !== 'construct' && profile !== 'classify' && profile !== 'solve')
            || (config.shape !== 'unrestricted' && config.shape !== 'one' && config.shape !== 'both')
            || (rewrite !== 'none' && rewrite !== 'distribute' && rewrite !== 'collect' && rewrite !== 'both')
            || (reasoning ? config.shape !== 'unrestricted' || rewrite !== 'none' : profile !== 'construct' && config.shape === 'unrestricted')
            || (profile !== 'solve' && rewrite !== 'none')) {
            throw new GeneratorValidationError(id, 'Incompatible affine equation profile, shape, or rewrite.');
        }
        const shape = reasoning ? pick(['one', 'both'] as const) : config.shape;
        const equation = reasoning ? drawReasoningEquation(shape === 'both') : buildEquation(config);
        const [a, b] = affineCoefficients(equation.left);
        const [c, d] = affineCoefficients(equation.right);
        const coefficient = difference(a, c);
        const rhs = difference(d, b);
        const reductions: AffineEquationReduction[] = [];
        if (equation.left.kind === 'product' || profile === 'classify') {
            const [first, second, ...rest] = expand(equation.left);
            reductions.push({kind: 'distribute', equation: {left: sum(first!, second!, ...rest), right: equation.right}});
        }
        if (rewrite === 'collect' || rewrite === 'both' || profile === 'classify') {
            const left = profile === 'classify' ? simplified(a, b) : linear(a, b);
            reductions.push({kind: 'collect', equation: {left, right: equation.right}});
        }
        if (c.numerator !== 0) {
            reductions.push({kind: 'subtract-variable-term', operand: c, equation: {left: simplified(coefficient, b), right: constant(d)}});
        }
        if (coefficient.numerator === 0) {
            return {data: {kind: id, profile, shape, equation, reductions, solution: {kind: rhs.numerator === 0 ? 'all' : 'none'}, substitution: null}};
        }
        if (b.numerator !== 0) {
            reductions.push({kind: 'subtract-constant', operand: b, equation: {left: variable(coefficient), right: constant(rhs)}});
        }
        const value = divide(rhs, coefficient);
        if (coefficient.numerator !== coefficient.denominator) {
            reductions.push({kind: 'divide-by-coefficient', operand: coefficient, equation: {left: variable(q1), right: constant(value)}});
        }
        const substitution = buildStatementAssignmentCheck(affineEquationStatement(equation), affineEquationVariable, affineEquationDomain,
            {symbolId: affineEquationVariable.symbolId, value, notation: affineEquationNotation(value)});
        return {data: {kind: id, profile, shape, equation, reductions, solution: {kind: 'one', value}, substitution}};
    }
}
