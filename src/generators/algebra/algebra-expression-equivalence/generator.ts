import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {AffineExpression, AlgebraExpressionEquivalenceProblem, AlgebraicScalar, ArithmeticOperation,
    CommonAffineDomain, ExactSymbolicExpressionNode as Node} from '../../../types/problems.ts';
import {makeSignedRational, negateSignedRational} from '../../number/signed-rational-helpers.ts';
import {buildAlgebraExpressionEquivalenceProblem} from '../algebra-equivalence-helpers.ts';
import {type AffineRewriteDescriptor} from '../../../types/problem-guards/algebra-equivalence.ts';
import {AlgebraExpressionEquivalenceGeneratorSchema, type AlgebraExpressionEquivalenceGeneratorConfig} from './spec.ts';

const generatorId = 'algebra-expression-equivalence';
const integer = (minimum: number, maximum: number): number => minimum + Math.floor(random() * (maximum - minimum + 1));
const scalar = (nonzero = false): AlgebraicScalar => {
    const numerator = integer(nonzero ? 1 : 0, 6) * (random() < 0.5 ? -1 : 1);
    return makeSignedRational(numerator, integer(1, 3));
};
const q = (value: number): AlgebraicScalar => makeSignedRational(value, 1);
const product = (a: AlgebraicScalar, b: AlgebraicScalar): AlgebraicScalar => makeSignedRational(a.numerator * b.numerator, a.denominator * b.denominator);
const sum = (a: AlgebraicScalar, b: AlgebraicScalar): AlgebraicScalar => makeSignedRational(a.numerator * b.denominator + b.numerator * a.denominator, a.denominator * b.denominator);
const number = (id: string, value: AlgebraicScalar): Node => ({id, kind: 'number', value,
    notation: value.denominator === 1 ? {kind: 'integer', numeral: String(value.numerator)} : {kind: 'fraction', ...value}});
const variable = (id: string, symbolId = 'x'): Node => ({id, kind: 'variable', symbolId});
const group = (id: string, expression: Node): Node => ({id, kind: 'group', expression});
const binary = (id: string, operation: ArithmeticOperation, left: Node, right: Node): Node => ({id, kind: 'binary', operation, left, right});
const term = (id: string, coefficient: AlgebraicScalar, atom: Node): Node => binary(id, 'multiplication', number(`${id}-coefficient`, coefficient), atom);
const declaration = (symbolId: string): CommonAffineDomain['symbols'][number] => ({symbolId, symbol: symbolId,
    domain: {kind: 'rational', lower: null, upper: null, excludedValues: []}});
const domain = (names: readonly [string, ...string[]]): CommonAffineDomain => ({domainId: 'independent-rationals', kind: 'independent-rational-variables',
    symbols: [declaration(names[0]), ...names.slice(1).map(declaration)]});
type MathematicalIdentity = {source: Node; rewritten: Node; symbols: readonly [string, ...string[]]; descriptor: Pick<AffineRewriteDescriptor, 'kind'> &
    {direction?: 'factored-to-expanded' | 'expanded-to-factored' | 'left-to-right' | 'right-to-left'};
    scoreContext?: AlgebraExpressionEquivalenceProblem['scoreContext']};

function distribution(k = scalar(true), a = scalar(true), b = scalar(true), expand?: boolean): MathematicalIdentity {
    const x = variable('x-atom'), y = variable('y-atom', 'y');
    const factored = binary('factored-product', 'multiplication', number('scalar', k), group('linear-group', binary('linear-sum', 'addition',
        term('first-term', a, x), term('second-term', b, y))));
    const expanded = binary('expanded-sum', 'addition', term('first-expanded', product(k, a), x), term('second-expanded', product(k, b), y));
    const expanding = expand ?? random() < 0.5;
    return {source: expanding ? factored : expanded, rewritten: expanding ? expanded : factored, symbols: ['x', 'y'],
        descriptor: {kind: 'distribution', direction: expanding ? 'factored-to-expanded' : 'expanded-to-factored'}};
}

function collection(): MathematicalIdentity {
    const scenario = integer(0, 3), count = integer(2, 4);
    const coefficients = scenario === 0 ? Array.from({length: count}, () => q(1))
        : scenario === 1 ? [q(3), q(-3)] : Array.from({length: count}, () => scalar());
    const terms = coefficients.map((coefficient, index): Node => scenario === 0 ? variable(`y-${index}`, 'y')
        : term(`term-${index}`, coefficient, variable(`y-${index}`, 'y')));
    const before = terms.slice(1).reduce((left, right, index) => binary(`sum-${index}`, 'addition', left, right), terms[0]);
    const coefficient = coefficients.reduce(sum, q(0));
    const after = coefficient.numerator === 0 ? number('collected-zero', q(0)) : term('collected-term', coefficient, variable('y-0', 'y'));
    return {source: before, rewritten: after, symbols: ['y'], descriptor: {kind: 'collection'}};
}

function association(): MathematicalIdentity {
    const multiplication = random() < 0.5, operation = multiplication ? 'multiplication' : 'addition';
    const first = multiplication ? number('first', scalar(true)) : variable('x-atom');
    const second = number('middle', scalar(true)), third = multiplication ? variable('x-atom') : variable('y-atom', 'y');
    const left = binary('left-root', operation, group('left-group', binary('left-inner', operation, first, second)), third);
    const right = binary('right-root', operation, first, group('right-group', binary('right-inner', operation, second, third)));
    const forward = random() < 0.5;
    return {source: forward ? left : right, rewritten: forward ? right : left, symbols: multiplication ? ['x'] : ['x', 'y'],
        descriptor: {kind: 'association', direction: forward ? 'left-to-right' : 'right-to-left'}};
}

function commutation(): MathematicalIdentity {
    const multiplication = random() < 0.5, operation = multiplication ? 'multiplication' : 'addition';
    const first = multiplication ? number('first', scalar(true)) : term('first-term', scalar(true), variable('x-atom'));
    const second = multiplication ? group('second-group', binary('inside', 'addition', variable('x-atom'), number('offset', scalar())))
        : term('second-term', scalar(true), variable('y-atom', 'y'));
    return {source: binary('source-root', operation, first, second), rewritten: binary('rewritten-root', operation, second, first),
        symbols: multiplication ? ['x'] : ['x', 'y'], descriptor: {kind: 'commutation'}};
}

function normalization(): MathematicalIdentity {
    const a = scalar(), b = scalar();
    const source = binary('source-sum', 'addition', binary('source-product', 'multiplication', number('multiplier', a),
        group('source-group', binary('source-inner', 'addition', variable('first-x'), number('offset', b)))), variable('second-x'));
    const rewritten = binary('rewritten-sum', 'addition', term('rewritten-term', sum(a, q(1)), variable('first-x')), number('rewritten-constant', product(a, b)));
    return {source, rewritten, symbols: ['x'], descriptor: {kind: 'coefficient-normalization'},
        scoreContext: {scoreSymbolId: 'x', adjustmentMultiplier: a, preliminaryOffset: b}};
}

function buildIdentity(identity: MathematicalIdentity, allowCounterexample: boolean): AlgebraExpressionEquivalenceProblem {
    const common = domain(identity.symbols);
    const source: AffineExpression = {expressionId: 'source', domainId: common.domainId, root: identity.source};
    const rewritten: AffineExpression = {expressionId: 'rewritten', domainId: common.domainId, root: identity.rewritten};
    const expressions: [AffineExpression, AffineExpression, ...AffineExpression[]] = [source, rewritten];
    const invalidCandidate = allowCounterexample && random() < 0.5;
    if (invalidCandidate) expressions.push({expressionId: 'candidate', domainId: common.domainId,
        root: binary('candidate-root', 'addition', structuredClone(identity.rewritten), random() < 0.5
            ? number('candidate-shift', q(1)) : variable('candidate-shift', identity.symbols[0]))});
    const descriptor = {...identity.descriptor, beforeExpressionId: source.expressionId, afterExpressionId: rewritten.expressionId,
        beforeSubtreeId: identity.source.id, afterSubtreeId: identity.rewritten.id} as AffineRewriteDescriptor;
    const data = buildAlgebraExpressionEquivalenceProblem({domain: common, expressions, sourceExpressionId: source.expressionId,
        equivalentExpressionId: rewritten.expressionId, rewriteSteps: [descriptor], candidateExpressionId: invalidCandidate ? 'candidate' : rewritten.expressionId});
    return identity.scoreContext ? {...data, scoreContext: identity.scoreContext} : data;
}

const fractions = (pairs: readonly (readonly [number, number])[]): AlgebraicScalar[] =>
    pairs.map(([numerator, denominator]) => makeSignedRational(numerator, denominator));
const factors = fractions([[1, 2], [2, 3], [3, 4]]);
const distributionTerms = fractions([[1, 2], [2, 3], [3, 4], [3, 5], [4, 5], [5, 6]]);
export const distributionFrames = factors.flatMap(multiplier => distributionTerms.flatMap(first => distributionTerms
    .filter(second => first !== second).map(second => [multiplier, first, second] as const)));

export function buildRationalDistribution(frame: typeof distributionFrames[number], expanding: boolean): AlgebraExpressionEquivalenceProblem {
    return buildIdentity(distribution(...frame, expanding), false);
}

type GroupOperation = 'addition' | 'subtraction';
const firstCoefficients = fractions([[3, 4], [5, 6], [7, 8], [4, 5]]);
const secondCoefficients = fractions([[1, 3], [2, 5], [3, 8], [1, 6]]);
const firstConstants = fractions([[1, 2], [5, 6], [7, 6]]);
const secondConstants = fractions([[1, 4], [1, 3], [2, 5]]);

export const collectionFrames = firstCoefficients.flatMap(first => secondCoefficients.filter(second => sum(first, second).denominator !== 1)
    .flatMap(second => firstConstants.flatMap(firstConstant => secondConstants
        .map(secondConstant => [first, second, firstConstant, secondConstant] as const))));

export function buildGroupedCollection(operation: GroupOperation, [a, c, b, d]: typeof collectionFrames[number]): AlgebraExpressionEquivalenceProblem {
    const common = domain(['x']);
    const firstTerm = term('first-term', a, variable('first-x'));
    const secondTerm = term('second-term', c, variable('second-x'));
    const firstConstant = number('first-constant', b);
    const secondConstant = number('second-constant', d);
    const first = group('first-expression', binary('first-affine-sum', 'addition', firstTerm, firstConstant));
    const second = group('second-expression', binary('second-affine-sum', 'addition', secondTerm, secondConstant));
    const source = binary('grouped-source', operation, first, second);
    // The operation applies to both corresponding terms of the second group.
    const constants = group('constant-group', binary('constant-operation', operation, firstConstant, secondConstant));
    const flattened = binary('separated-sum', 'addition', binary('separated-terms', operation, firstTerm, secondTerm), constants);
    const combine = (left: AlgebraicScalar, right: AlgebraicScalar): AlgebraicScalar =>
        sum(left, operation === 'subtraction' ? negateSignedRational(right) : right);
    const collected = term('collected-term', combine(a, c), variable('collected-x'));
    const collectedSum = binary('collected-sum', 'addition', collected, constants);
    const constant = number('combined-constant', combine(b, d));
    const rewritten = binary('collected-sum', 'addition', collected, constant);
    const expression = (expressionId: string, root: Node): AffineExpression => ({expressionId, domainId: common.domainId, root});
    return buildAlgebraExpressionEquivalenceProblem({domain: common, sourceExpressionId: 'source', equivalentExpressionId: 'rewritten',
        expressions: [expression('source', source), expression('separated', flattened), expression('collected', collectedSum), expression('rewritten', rewritten)],
        rewriteSteps: [
            {kind: 'coefficient-normalization', beforeExpressionId: 'source', afterExpressionId: 'separated',
                beforeSubtreeId: source.id, afterSubtreeId: flattened.id},
            {kind: 'collection', beforeExpressionId: 'separated', afterExpressionId: 'collected',
                beforeSubtreeId: flattened.id, afterSubtreeId: collectedSum.id},
            {kind: 'constant-arithmetic', beforeExpressionId: 'collected', afterExpressionId: 'rewritten',
                beforeSubtreeId: constants.id, afterSubtreeId: constant.id}
        ], candidateExpressionId: 'rewritten'});
}

export class AlgebraExpressionEquivalenceGenerator implements ProblemGenerator<AlgebraExpressionEquivalenceProblem, AlgebraExpressionEquivalenceGeneratorConfig> {
    type: AbstractProblem['type'] = 'arithmetic';
    schema = AlgebraExpressionEquivalenceGeneratorSchema;

    generate(config: AlgebraExpressionEquivalenceGeneratorConfig): ProblemStub<AlgebraExpressionEquivalenceProblem> {
        validateConfigFields(generatorId, config, ['relation']);
        const {relation} = config;
        if (relation === 'rational-distribution') {
            const frame = distributionFrames[integer(0, distributionFrames.length - 1)]!;
            return {data: buildRationalDistribution(frame, random() < 0.5)};
        }
        if (relation === 'grouped-addition' || relation === 'grouped-subtraction') {
            const frame = collectionFrames[integer(0, collectionFrames.length - 1)]!;
            return {data: buildGroupedCollection(relation === 'grouped-addition' ? 'addition' : 'subtraction', frame)};
        }
        if (!relation || !['distribution', 'collection', 'association', 'commutation', 'normalization'].includes(relation)) {
            throw new GeneratorValidationError(generatorId, 'Choose an actual affine expression identity relation.');
        }
        const identity = relation === 'distribution' ? distribution() : relation === 'collection' ? collection()
            : relation === 'association' ? association() : relation === 'commutation' ? commutation() : normalization();
        return {data: buildIdentity(identity, true)};
    }
}
