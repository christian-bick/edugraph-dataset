import {AlgebraEvidenceError} from './algebra-evidence-error.ts';
import type {AffineNormalizationProof, AlgebraicScalar, AlgebraVariableMeaningProblem, ExactAffineNormalForm,
    ExactCoefficientArithmetic, VariableMeaningDomain} from '../problems.ts';
import {isCanonicalSignedRational} from './signed-rational.ts';
import {affineCoefficientArithmetic, equalAffineNormalForms, equalAffineScalars, isAffineExpression,
    isAffineNormalizationProof, isCommonAffineDomain, isExactAffineNormalForm, negateAffineScalar} from './algebra-affine.ts';
import {inspectAlgebraicExpression, isAlgebraicDomainMember, isAlgebraicVariableDomain} from './algebra-syntax.ts';
import {isStatementAssignmentCheck} from './algebra-statement-core.ts';
import {isRecord, isTrimmedNonemptyString, isDenseArray} from './values.ts';

export type VariableMeaningCore = Pick<AlgebraVariableMeaningProblem, 'domain' | 'symbol' | 'quantity' | 'proofDomain' | 'expressions' | 'relation'>;
const fail = (message: string): never => { throw new AlgebraEvidenceError('algebra-variable-models', message); };
const require: (condition: unknown, message?: string) => asserts condition = (condition, message = 'Invalid exact variable-meaning evidence.') => {
    if (!condition) fail(message);
};
const zero: AlgebraicScalar = {numerator: 0, denominator: 1};
export const allRationals = () => ({kind: 'rational' as const, lower: null, upper: null, excludedValues: []});

/** These four infinite sets make the displayed domain and its all-Q inclusion exact. */
export function isNamedVariableDomain(value: unknown): value is VariableMeaningDomain {
    if (!isRecord(value) || !isTrimmedNonemptyString(value.domainId) || typeof value.name !== 'string' || !isAlgebraicVariableDomain(value.set)) return false;
    const definitions = {
        'rational-numbers': ['rational', false], integers: ['integer', false],
        'nonnegative-rational-numbers': ['rational', true], 'nonnegative-integers': ['integer', true]
    } as const;
    if (!Object.hasOwn(definitions, value.name)) return false;
    const [kind, nonnegative] = definitions[value.name as keyof typeof definitions];
    return value.set.kind === kind && value.set.upper === null && value.set.excludedValues.length === 0
        && (nonnegative ? value.set.lower !== null && value.set.lower.inclusive && equalAffineScalars(value.set.lower.value, zero)
            : value.set.lower === null);
}

export function inspectVariableMeaningCore(value: unknown): VariableMeaningCore {
    require(isRecord(value) && isNamedVariableDomain(value.domain) && isRecord(value.symbol) && isTrimmedNonemptyString(value.symbol.symbolId) && isTrimmedNonemptyString(value.symbol.symbol));
    require(isCommonAffineDomain(value.proofDomain) && value.proofDomain.symbols.length === 1 && value.proofDomain.domainId !== value.domain.domainId);
    const proofDomain = value.proofDomain, declaration = proofDomain.symbols[0];
    require(declaration.symbolId === value.symbol.symbolId && declaration.symbol === value.symbol.symbol);
    require(isRecord(value.quantity));
    const quantity = value.quantity;
    require(quantity.kind === 'number' ? quantity.referent === 'mathematical-number' && quantity.unit === 'none'
        : quantity.kind === 'count' ? quantity.referent === 'tokens-in-a-bag' && quantity.unit === 'tokens' && value.domain.name === 'nonnegative-integers'
            : quantity.kind === 'length' && quantity.referent === 'segment-length' && quantity.unit === 'meters' && value.domain.name === 'nonnegative-rational-numbers');
    require(isDenseArray(value.expressions) && value.expressions.length === 2);
    for (const expression of value.expressions) require(isAffineExpression(expression, value.proofDomain));
    const expressions = value.expressions as unknown as VariableMeaningCore['expressions'];
    require(expressions[0].expressionId !== expressions[1].expressionId && isRecord(value.relation)
        && value.relation.leftExpressionId === expressions[0].expressionId && value.relation.rightExpressionId === expressions[1].expressionId);
    require(expressions.some(expression => inspectAlgebraicExpression(expression.root, proofDomain.symbols).some(node => node.kind === 'variable')),
        'The original relation must contain its declared primary variable.');
    return value as unknown as VariableMeaningCore;
}

const coefficient = (form: ExactAffineNormalForm, symbolId: string): AlgebraicScalar => form.coefficients.find(row => row.symbolId === symbolId)?.coefficient ?? zero;
export const variableMeaningEquation = (core: VariableMeaningCore) => ({operator: 'equal' as const, left: core.expressions[0].root, right: core.expressions[1].root});
export const variableMeaningAmbientDomain = () => ({kind: 'numeric' as const, values: allRationals()});
function arithmetic(value: unknown, expected: ExactCoefficientArithmetic): boolean {
    return isRecord(value) && value.kind === 'binary' && value.operation === expected.operation && isDenseArray(value.operands) && value.operands.length === 2
        && isCanonicalSignedRational(value.operands[0]) && equalAffineScalars(value.operands[0], expected.operands[0])
        && isCanonicalSignedRational(value.operands[1]) && equalAffineScalars(value.operands[1], expected.operands[1])
        && isCanonicalSignedRational(value.result) && equalAffineScalars(value.result, expected.result);
}
export function variableMeaningDifferences(core: VariableMeaningCore, left: AffineNormalizationProof, right: AffineNormalizationProof) {
    const coefficientDifference = affineCoefficientArithmetic('subtraction', coefficient(left.rootNormalForm, core.symbol.symbolId), coefficient(right.rootNormalForm, core.symbol.symbolId));
    const constantDifference = affineCoefficientArithmetic('subtraction', left.rootNormalForm.constant, right.rootNormalForm.constant);
    require(coefficientDifference.result.numerator !== 0, 'A particular value requires a nonzero affine difference coefficient.');
    const inverseArithmetic = affineCoefficientArithmetic('division', negateAffineScalar(constantDifference.result), coefficientDifference.result);
    require(isAlgebraicDomainMember(inverseArithmetic.result, core.domain.set), 'The unique rational value must belong to the named domain.');
    return {coefficientDifference, constantDifference, inverseArithmetic};
}

/** Validate all supplied proofs semantically, including legal alternate proof orders and exact spelling. */
export function isAlgebraVariableMeaningProblem(value: unknown): value is AlgebraVariableMeaningProblem {
    try {
        const core = inspectVariableMeaningCore(value);
        if (!isRecord(value) || value.kind !== 'algebra-variable-models' || !isRecord(value.role)) return false;
        const role = value.role;
        if (role.kind === 'particular-unknown') {
            if (role.situation !== 'one-fixed-situation' || !isRecord(role.uniqueValueWitness)) return false;
            const witness = role.uniqueValueWitness;
            if (!isAffineNormalizationProof(witness.leftNormalization, core.expressions[0], core.proofDomain)
                || !isAffineNormalizationProof(witness.rightNormalization, core.expressions[1], core.proofDomain)) return false;
            const expected = variableMeaningDifferences(core, witness.leftNormalization, witness.rightNormalization);
            return arithmetic(witness.coefficientDifference, expected.coefficientDifference) && arithmetic(witness.constantDifference, expected.constantDifference)
                && arithmetic(witness.inverseArithmetic, expected.inverseArithmetic) && isCanonicalSignedRational(witness.uniqueValue)
                && equalAffineScalars(witness.uniqueValue, expected.inverseArithmetic.result)
                && isStatementAssignmentCheck(witness.verification, variableMeaningEquation(core), core.symbol, variableMeaningAmbientDomain())
                && equalAffineScalars(witness.verification.binding.value, witness.uniqueValue) && witness.verification.comparison.truth;
        }
        if (role.kind !== 'arbitrary-generalized-number' || role.quantifier !== 'for-every-domain-member'
            || role.domainInclusion !== 'named-domain-subset-of-rationals' || !isRecord(role.universalProof)) return false;
        const proof = role.universalProof;
        return proof.domainId === core.proofDomain.domainId && proof.leftExpressionId === core.expressions[0].expressionId
            && proof.rightExpressionId === core.expressions[1].expressionId
            && isAffineNormalizationProof(proof.leftNormalization, core.expressions[0], core.proofDomain)
            && isAffineNormalizationProof(proof.rightNormalization, core.expressions[1], core.proofDomain)
            && isExactAffineNormalForm(proof.commonNormalForm, core.proofDomain)
            && equalAffineNormalForms(proof.leftNormalization.rootNormalForm, proof.commonNormalForm)
            && equalAffineNormalForms(proof.rightNormalization.rootNormalForm, proof.commonNormalForm);
    } catch { return false; }
}
