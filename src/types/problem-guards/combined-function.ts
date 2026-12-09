import type {CombinedFunctionProblem, FunctionInputInterval, FunctionInputSet, FunctionRuleExpression as Expr} from '../combined-function-problems.ts';
import type {AlgebraicDomainBound, ArithmeticOperation} from '../problems.ts';
import {compareSignedRationals as compare, isCanonicalSignedRational} from './signed-rational.ts';
import {isDenseArray, isRecord, isSafeInteger} from './values.ts';

const isOperation = (v: unknown): v is ArithmeticOperation => v === 'addition' || v === 'subtraction' || v === 'multiplication' || v === 'division';
const isBound = (v: unknown): v is AlgebraicDomainBound =>
    isRecord(v) && typeof v.inclusive === 'boolean' && isCanonicalSignedRational(v.value);
function isInterval(v: unknown): v is FunctionInputInterval {
    if (!isRecord(v) || v.kind !== 'interval' || !isBound(v.lower) || !isBound(v.upper) || !isDenseArray(v.excluded)
        || !v.excluded.every(isCanonicalSignedRational)) return false;
    const {lower, upper, excluded} = v, order = compare(lower.value, upper.value);
    return (order < 0 || (order === 0 && lower.inclusive && upper.inclusive)) && excluded.every((x, i) =>
        compare(x, lower.value) > 0 && compare(x, upper.value) < 0 && (i === 0 || compare(excluded[i - 1]!, x) < 0));
}
const isSet = (v: unknown): v is FunctionInputSet => isInterval(v) || (isRecord(v) && v.kind === 'empty');

function isRule(v: unknown, depth = 0): v is Expr {
    if (!isRecord(v) || depth > 16) return false;
    switch (v.kind) {
        case 'input': return true;
        case 'integer': return isSafeInteger(v.value);
        case 'binary': return isOperation(v.operation) && isRule(v.left, depth + 1) && isRule(v.right, depth + 1);
        case 'square-root': return isRule(v.argument, depth + 1);
        case 'exponential': return isSafeInteger(v.base) && v.base > 1 && isRule(v.argument, depth + 1);
        default: return false;
    }
}

/** Match the supplied result syntax against an original rule, optionally substituting for its input. */
function matches(expected: Expr, actual: Expr, input?: Expr): boolean {
    switch (expected.kind) {
        case 'input': return input ? matches(input, actual) : actual.kind === 'input';
        case 'integer': return actual.kind === 'integer' && expected.value === actual.value;
        case 'square-root': return actual.kind === 'square-root' && matches(expected.argument, actual.argument, input);
        case 'exponential': return actual.kind === 'exponential' && expected.base === actual.base && matches(expected.argument, actual.argument, input);
        case 'binary': return actual.kind === 'binary' && expected.operation === actual.operation
            && matches(expected.left, actual.left, input) && matches(expected.right, actual.right, input);
    }
}

export function isCombinedFunctionProblem(v: unknown): v is CombinedFunctionProblem {
    if (!isRecord(v) || v.kind !== 'combined-function-rules' || !isRecord(v.f) || !isRule(v.f.rule) || !isInterval(v.f.domain)
        || !isRecord(v.g) || !isRule(v.g.rule) || !isInterval(v.g.domain) || !isRecord(v.arithmetic) || !isRecord(v.composition)) return false;
    const {arithmetic, composition} = v;
    return isOperation(arithmetic.operation) && isRule(arithmetic.rule) && arithmetic.rule.kind === 'binary'
        && arithmetic.rule.operation === arithmetic.operation && matches(v.f.rule, arithmetic.rule.left) && matches(v.g.rule, arithmetic.rule.right)
        && (arithmetic.operation === 'division' ? isCanonicalSignedRational(arithmetic.denominatorZero) : arithmetic.denominatorZero === null)
        && (arithmetic.simplified === null || (arithmetic.operation === 'division' && isRule(arithmetic.simplified)))
        && isSet(arithmetic.domain) && isRule(composition.rule) && matches(v.f.rule, composition.rule, v.g.rule)
        && isInterval(composition.outerPreimage) && isSet(composition.domain);
}
