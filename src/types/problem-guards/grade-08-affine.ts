import type {AffineEquationExpression, AffineEquationSyntax, SingleVariableAffineProblem} from '../grade-08-equations.ts';
import {isCanonicalSignedRational} from './signed-rational.ts';
import {isRecord} from './values.ts';

function isExpression(value: unknown, depth = 0): value is AffineEquationExpression {
    if (!isRecord(value) || depth > 3) return false;
    if (value.kind === 'constant' || value.kind === 'variable') return isCanonicalSignedRational(value.coefficient);
    if (value.kind === 'product') return isCanonicalSignedRational(value.factor) && isExpression(value.expression, depth + 1);
    return value.kind === 'sum' && Array.isArray(value.terms) && value.terms.length >= 2 && value.terms.length <= 4
        && value.terms.every(term => isExpression(term, depth + 1));
}

function isEquation(value: unknown): value is AffineEquationSyntax {
    return isRecord(value) && isExpression(value.left) && isExpression(value.right);
}

export function isSingleVariableAffineProblem(value: unknown): value is SingleVariableAffineProblem {
    if (!isRecord(value) || value.kind !== 'single-variable-affine-equations'
        || !['construct', 'classify', 'solve'].includes(String(value.profile))
        || !['unrestricted', 'one', 'both'].includes(String(value.shape))
        || !isEquation(value.equation) || !Array.isArray(value.reductions) || !isRecord(value.solution)) return false;
    const kinds = ['distribute', 'collect', 'subtract-variable-term', 'subtract-constant', 'divide-by-coefficient'];
    if (!value.reductions.every(step => isRecord(step) && kinds.includes(String(step.kind))
        && isEquation(step.equation)
        && (step.kind === 'distribute' || step.kind === 'collect' || isCanonicalSignedRational(step.operand)))) return false;
    if (value.solution.kind === 'one') {
        return isCanonicalSignedRational(value.solution.value) && isRecord(value.substitution)
            && isCanonicalSignedRational(value.substitution.left) && isCanonicalSignedRational(value.substitution.right);
    }
    return (value.solution.kind === 'none' || value.solution.kind === 'all') && value.substitution === null;
}
