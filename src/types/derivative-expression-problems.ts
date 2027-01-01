import {isDenseArray, isRecord, isSafeInteger} from './problem-guards/values.ts';

export type ElementaryFunction = Readonly<
    | {kind: 'power'; coefficient: number; exponent: number}
    | {kind: 'affine'; slope: number; intercept: number}
    | {kind: 'exponential'; coefficient: number; base: 2 | 3 | 'e'}
    | {kind: 'trigonometric'; coefficient: number; function: 'sin' | 'cos'}
>;
export type DerivativeTerm = Readonly<{rule: ElementaryFunction; logFactor?: 2 | 3}>;
export type ElementaryDerivation = Readonly<{rule: ElementaryFunction; derivative: DerivativeTerm}>;
export type DerivativeExpressionTask = 'constant' | 'power' | 'exponential' | 'trigonometric' | 'linearity' | 'product' | 'composition';
type ElementaryTask = 'constant' | 'power' | 'exponential' | 'trigonometric';

type DerivativeExpressionEvidence = Readonly<{kind: 'derivative-expressions'; excludedInput: number | null}>;
export type DerivativeExpressionProblem = DerivativeExpressionEvidence & Readonly<
    | {task: ElementaryTask; expression: ElementaryDerivation}
    | {task: 'linearity'; terms: readonly [ElementaryDerivation, ElementaryDerivation]; weights: readonly [number, number];
        result: readonly [DerivativeTerm, DerivativeTerm]}
    | {task: 'product'; factors: readonly [ElementaryDerivation, ElementaryDerivation]}
    | {task: 'composition'; outer: ElementaryDerivation; inner: ElementaryDerivation & {rule: Extract<ElementaryFunction, {kind: 'affine'}>}}
>;

export function differentiateElementary(rule: ElementaryFunction): DerivativeTerm {
    switch (rule.kind) {
        case 'power':
            return rule.exponent === 0
                ? {rule: {kind: 'power', coefficient: 0, exponent: 0}}
                : {rule: {kind: 'power', coefficient: rule.coefficient * rule.exponent, exponent: rule.exponent - 1}};
        case 'affine':
            return {rule: {kind: 'power', coefficient: rule.slope, exponent: 0}};
        case 'exponential':
            return rule.base === 'e' ? {rule} : {rule, logFactor: rule.base};
        case 'trigonometric':
            return {rule: rule.function === 'sin'
                ? {...rule, function: 'cos'}
                : {...rule, coefficient: -rule.coefficient, function: 'sin'}};
    }
}

export function elementaryDerivation<Rule extends ElementaryFunction>(rule: Rule) {
    return {rule, derivative: differentiateElementary(rule)};
}

export function weightedDerivative(term: DerivativeTerm, weight: number): DerivativeTerm {
    const {rule} = term;
    return {...term, rule: rule.kind === 'affine'
        ? {...rule, slope: rule.slope * weight, intercept: rule.intercept * weight}
        : {...rule, coefficient: rule.coefficient * weight}};
}

export const hasReciprocal = (rule: ElementaryFunction) => rule.kind === 'power' && rule.exponent < 0;
const boundedInteger = (value: unknown) => isSafeInteger(value) && Math.abs(value) <= 48;
const isPair = (value: unknown): value is [unknown, unknown] => isDenseArray(value) && value.length === 2;

function isFunction(value: unknown): value is ElementaryFunction {
    if (!isRecord(value)) return false;
    switch (value.kind) {
        case 'power':
            return boundedInteger(value.coefficient) && isSafeInteger(value.exponent) && value.exponent >= -4 && value.exponent <= 4;
        case 'affine':
            return boundedInteger(value.slope) && value.slope !== 0 && boundedInteger(value.intercept);
        case 'exponential':
            return boundedInteger(value.coefficient) && (value.base === 'e' || value.base === 2 || value.base === 3);
        case 'trigonometric':
            return boundedInteger(value.coefficient) && (value.function === 'sin' || value.function === 'cos');
        default:
            return false;
    }
}

function sameFunction(value: unknown, expected: ElementaryFunction): boolean {
    return isFunction(value) && Object.entries(expected).every(([key, member]) => Object.hasOwn(value, key)
        && (value as Record<string, unknown>)[key] === member);
}

function sameDerivative(value: unknown, expected: DerivativeTerm): boolean {
    return isRecord(value) && value.logFactor === expected.logFactor && sameFunction(value.rule, expected.rule);
}

function isDerivation(value: unknown): value is ElementaryDerivation {
    return isRecord(value) && isFunction(value.rule) && sameDerivative(value.derivative, differentiateElementary(value.rule));
}

export function isDerivativeExpressionProblem(value: unknown): value is DerivativeExpressionProblem {
    if (!isRecord(value) || value.kind !== 'derivative-expressions') return false;
    const {task, excludedInput} = value;
    if (task === 'linearity') {
        const {terms, weights, result} = value;
        if (!isPair(terms) || !isPair(weights) || !isPair(result)) return false;
        const [left, right] = terms;
        const [a, b] = weights;
        return isDerivation(left) && isDerivation(right) && isSafeInteger(a) && isSafeInteger(b)
            && Math.abs(a) > 1 && Math.abs(b) > 1 && Math.abs(a) <= 5 && Math.abs(b) <= 5
            && excludedInput === (hasReciprocal(left.rule) || hasReciprocal(right.rule) ? 0 : null)
            && sameDerivative(result[0], weightedDerivative(left.derivative, a))
            && sameDerivative(result[1], weightedDerivative(right.derivative, b));
    }
    if (task === 'product') {
        const {factors} = value;
        if (!isPair(factors)) return false;
        const [left, right] = factors;
        return isDerivation(left) && isDerivation(right)
            && excludedInput === (hasReciprocal(left.rule) || hasReciprocal(right.rule) ? 0 : null);
    }
    if (task === 'composition') {
        const {inner, outer} = value;
        return isDerivation(inner) && isDerivation(outer) && inner.rule.kind === 'affine'
            && excludedInput === (hasReciprocal(outer.rule) ? -inner.rule.intercept / inner.rule.slope || 0 : null);
    }
    const {expression} = value;
    if (!isDerivation(expression)) return false;
    const {rule} = expression;
    if (excludedInput !== (hasReciprocal(rule) ? 0 : null)) return false;
    switch (task) {
        case 'constant': return rule.kind === 'power' && rule.exponent === 0;
        case 'power': return rule.kind === 'power' && rule.exponent !== 0;
        case 'exponential': return rule.kind === 'exponential';
        case 'trigonometric': return rule.kind === 'trigonometric';
        default: return false;
    }
}
