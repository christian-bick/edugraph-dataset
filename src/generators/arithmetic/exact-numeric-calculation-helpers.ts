import {evaluateNumericExpression, inspectNumericExpression, nextNumericReduction, numericPrecedenceWitnesses,
    selectNextNumericReduction as selectReduction} from '../../types/problem-guards/exact-numeric-calculation.ts';
import {isCanonicalSignedRational} from '../../types/problem-guards/signed-rational.ts';
import {isRecord as record, isSafeInteger as integer} from '../../types/problem-guards/values.ts';
import type {ExactNumericCalculation, ExactNumericExpressionConstraints, ExactNumericNodeValue, ExactNumericReduction,
    ExactNumericValue, ExactNumericalExpressionNode} from '../../types/problems.ts';
import {withGeneratorValidation} from '../validated-calculation.ts';

const fail = (message: string): never => { throw new RangeError(message); };

function policy(constraints: ExactNumericExpressionConstraints): (value: ExactNumericValue) => void {
    if (!record(constraints) || !['rational', 'nonnegative-rational', 'integer', 'nonnegative-integer'].includes(constraints.domain)
        || !isCanonicalSignedRational(constraints.maximumAbsoluteValue) || constraints.maximumAbsoluteValue.numerator < 0
        || !integer(constraints.maximumNodes) || constraints.maximumNodes < 1 || !integer(constraints.maximumDepth) || constraints.maximumDepth < 1
        || !integer(constraints.maximumExponent) || constraints.maximumExponent < 0) return fail('A complete explicit numeric construction policy is required.');
    return value => {
        if ((constraints.domain.startsWith('nonnegative') && value.numerator < 0)
            || (constraints.domain.endsWith('integer') && value.denominator !== 1)
            || BigInt(Math.abs(value.numerator)) * BigInt(constraints.maximumAbsoluteValue.denominator)
                > BigInt(constraints.maximumAbsoluteValue.numerator) * BigInt(value.denominator)) return fail('A mathematical quantity violates the explicit numeric policy.');
    };
}

/** Construct complete exact evidence from literal numeric syntax under an explicit local policy. */
function build(expression: ExactNumericalExpressionNode, constraints: ExactNumericExpressionConstraints): ExactNumericCalculation {
    const check = policy(constraints);
    const entries = inspectNumericExpression(expression, (count, depth) => {
        if (count > constraints.maximumNodes || depth > constraints.maximumDepth) fail('The expression exceeds the explicit node/depth policy.');
    }, exponent => {
        if (exponent > constraints.maximumExponent) fail('A power needs a nonnegative safe integer exponent within the explicit policy.');
    });
    const {values, facts} = evaluateNumericExpression(expression, undefined, check);
    const reductions: ExactNumericReduction[] = [];
    let current = expression;
    let step: ExactNumericReduction | null;
    while ((step = nextNumericReduction(current, values))) {
        reductions.push(step);
        current = step.after;
    }
    const nodeValues: ExactNumericNodeValue[] = entries.map(({node}) => ({nodeId: node.id, value: values.get(node.id)!}));
    return {expression, nodeValues: nodeValues as [ExactNumericNodeValue, ...ExactNumericNodeValue[]],
        powerFacts: facts, reductions,
        finalValue: values.get(expression.id)!, precedenceWitness: numericPrecedenceWitnesses(entries, reductions)[0] ?? null};
}

export const buildExactNumericCalculation = withGeneratorValidation('numerical-power-expressions', build);
export const selectNextNumericReduction = withGeneratorValidation('numerical-power-expressions', selectReduction);
