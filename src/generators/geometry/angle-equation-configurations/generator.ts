import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import {substituteAlgebraicBindings} from '../../../types/problem-guards/algebra-expression.ts';
import type {AngleEquationConfigurationProblem, AngleEquationRelation, ArithmeticOperation,
    ExactEquation, ExactNumericLiteral, ExactSymbolicExpressionNode as Node} from '../../../types/problems.ts';
import {buildExactNumericCalculation} from '../../arithmetic/exact-numeric-calculation-helpers.ts';
import {AngleEquationConfigurationsGeneratorSchema, type AngleEquationConfigurationsGeneratorConfig} from './spec.ts';

type Frame = Readonly<{
    measures: readonly [number, number];
    coefficients: readonly [number, number];
    midpoint: number;
    target: 0 | 1;
}>;

const frames = {
    supplementary: [{measures: [68, 112], coefficients: [3, 5], midpoint: 20, target: 0},
        {measures: [53, 127], coefficients: [4, 8], midpoint: 14, target: 1}],
    complementary: [{measures: [30, 60], coefficients: [2, 4], midpoint: 12, target: 1},
        {measures: [28, 62], coefficients: [3, 5], midpoint: 11, target: 0}],
    vertical: [{measures: [73, 73], coefficients: [4, 2], midpoint: 17, target: 1},
        {measures: [72, 72], coefficients: [5, 3], midpoint: 13, target: 0}],
    adjacent: [{measures: [65, 60], coefficients: [3, 2], midpoint: 20, target: 0},
        {measures: [57, 53], coefficients: [4, 3], midpoint: 16, target: 1}]
} as const satisfies Record<AngleEquationRelation, readonly Frame[]>;

const pick = <T>(options: readonly T[]): T => options[Math.floor(random() * options.length)]!;
const exact = (numerator: number) => ({numerator, denominator: 1});
const variable = {symbolId: 'x', symbol: 'x'} as const;
const number = (id: string, value: number): ExactNumericLiteral =>
    ({id, kind: 'number', value: exact(value), notation: {kind: 'integer', numeral: String(value)}});
const binary = (id: string, operation: ArithmeticOperation, left: Node, right: Node): Node =>
    ({id, kind: 'binary', operation, left, right});
const group = (id: string, expression: Node): Node => ({id, kind: 'group', expression});
const equation = (left: Node, right: Node): ExactEquation => ({operator: 'equal', left, right});

function linear(id: string, coefficient: number, constant: number): Node {
    if (coefficient === 0) return number(id, constant);
    const x = {kind: 'variable', symbolId: variable.symbolId, id: `${id}-x`} as const;
    const term = coefficient === 1 ? x : binary(`${id}-term`, 'multiplication', number(`${id}-coefficient`, coefficient), x);
    return constant === 0 ? term : binary(id, constant > 0 ? 'addition' : 'subtraction', term, number(`${id}-constant`, Math.abs(constant)));
}

function choices(frame: Frame, vertical: boolean): number[] {
    const [first, second] = frame.measures;
    const [a, b] = frame.coefficients;
    return [-2, -1, 0, 1, 2].map(offset => frame.midpoint + offset)
        .filter(x => first - a * x + (vertical ? 0 : second - b * x) !== 0);
}

export class AngleEquationConfigurationsGenerator implements ProblemGenerator<AngleEquationConfigurationProblem, AngleEquationConfigurationsGeneratorConfig> {
    type = 'shape' as const;
    schema = AngleEquationConfigurationsGeneratorSchema;

    generate(config: AngleEquationConfigurationsGeneratorConfig): ProblemStub<AngleEquationConfigurationProblem> {
        validateConfigFields('angle-equation-configurations', config, ['profile']);
        const {profile} = config;
        if (!profile || !Object.hasOwn(frames, profile)) {
            throw new GeneratorValidationError('angle-equation-configurations', 'Choose one of the four angle relations.');
        }

        const frame = pick<Frame>(frames[profile]);
        const vertical = profile === 'vertical';
        const x = pick(choices(frame, vertical));
        const [first, second] = frame.measures;
        const [a, b] = frame.coefficients;
        const firstConstant = first - a * x;
        const secondConstant = second - b * x;
        const left = linear('first-angle', a, firstConstant);
        const right = linear('second-angle', b, secondConstant);
        const wholeDegrees = first + second;
        const initial = vertical ? equation(left, right) : equation(
            binary('angle-sum', 'addition', group('first-group', left), group('second-group', right)), number('whole', wholeDegrees));
        const coefficient = vertical ? a - b : a + b;
        const constant = vertical ? firstConstant : firstConstant + secondConstant;
        const total = vertical ? secondConstant : wholeDegrees;
        const reduced = equation(linear('reduced-left', coefficient, constant), number('reduced-right', total));
        const steps: AngleEquationConfigurationProblem['steps'] = [
            vertical ? {kind: 'subtract-variable', amount: exact(b), equation: reduced} : {kind: 'collect', equation: reduced},
            {kind: 'subtract-constant', amount: exact(constant), equation: equation(
                linear('constant-removed', coefficient, 0), number('new-total', total - constant))},
            {kind: 'divide', amount: exact(coefficient), equation: equation(linear('isolated', 1, 0), number('value', x))}
        ];
        const binding = number('binding', x);
        const substitution = buildExactNumericCalculation(substituteAlgebraicBindings(frame.target === 0 ? left : right,
            new Map([[variable.symbolId, {...variable, value: binding.value, notation: binding.notation}]])), {
            domain: 'integer', maximumAbsoluteValue: exact(360), maximumNodes: 10, maximumDepth: 6, maximumExponent: 0
        });
        const base = {kind: 'angle-equation-configurations', variable, target: frame.target, equation: initial,
            solution: exact(x), steps, substitution} as const;
        const firstAngle = {fromRay: 'A', toRay: 'B', expression: left, degrees: first} as const;

        if (profile === 'vertical') return {data: {...base, profile, rays: {A: 0, B: first, C: 180, D: 180 + second},
            angles: [firstAngle, {fromRay: 'C', toRay: 'D', expression: right, degrees: second}]}};
        return {data: {...base, profile, wholeDegrees, rays: {A: 0, B: first, C: wholeDegrees},
            angles: [firstAngle, {fromRay: 'B', toRay: 'C', expression: right, degrees: second}]}};
    }
}
