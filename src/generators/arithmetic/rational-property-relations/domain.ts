import type {ExactNumericValue, ExactNumericalExpressionNode as Node, RationalPropertyRelationProblem} from '../../../types/problems.ts';
import {addAffineScalars} from '../../algebra/algebra-affine-helpers.ts';
import {makeCoordinateNotation} from '../../coordinate/coordinate-helpers.ts';
import {makeSignedRational} from '../../number/signed-rational-helpers.ts';
import {buildExactNumericCalculation} from '../exact-numeric-calculation-helpers.ts';
import type {PropertyStrategyProfile} from './spec.ts';

type Literal = Extract<Node, {kind: 'number'}>;
type Operation = Extract<Node, {kind: 'binary'}>['operation'];
type Value = Pick<Literal, 'value' | 'notation'>;
type Triple = readonly [Value, Value, Value];
type Frame = readonly [Value, Value, Value, Value?];
type Rewrite = RationalPropertyRelationProblem['rewrites'][number];
type Law = PropertyStrategyProfile['law'];

function value(numerator: number, denominator = 1,
    form: Value['notation']['kind'] = denominator === 1 ? 'integer' : 'fraction'): Value {
    const scalar = makeSignedRational(numerator, denominator);
    return {value: scalar, notation: makeCoordinateNotation(scalar, form)};
}

const decimal = (coefficient: number): Value => value(coefficient, 100, 'decimal');

const rationalAddends = [
    [value(-3, 4), value(1, 3), decimal(-25)],
    [decimal(-150), value(2, 3), value(-1, 2)],
    [value(-7, 4), value(1), decimal(-25)]
] as const;
const rationalFactors = [
    [value(-3, 2), decimal(50), value(2, 3)],
    [decimal(-125), value(2, 3), value(4, 5)],
    [value(-2), value(5, 6), decimal(50)]
] as const;
const rationalProducts = [
    [decimal(-150), value(2, 3), value(4, 3)],
    [value(-5, 2), value(2, 5), decimal(80)],
    [value(-2), decimal(50), value(3, 2)]
] as const;
const rationalDivisions = [
    [decimal(75), value(-3, 2), value(-3, 4)],
    [value(2, 3), value(-4, 3), value(-2)],
    [decimal(80), value(-8, 5), value(-4, 5)]
] as const;

// Reordering or regrouping brings the first and third entries together. In
// distributive frames, the outside factor is first and the addends follow it.
const evaluated = {
    integer: {
        addition: [[value(24), value(3), value(6), value(2)], [value(27), value(9), value(3), value(3)],
            [value(32), value(4), value(8), value(1)]],
        multiplication: [[value(2), value(21), value(2), value(2)], [value(2), value(23), value(2), value(3)],
            [value(2), value(24), value(2), value(1)]],
        distribution: [[value(2), value(30), value(4), value(2)], [value(3), value(30), value(2), value(3)],
            [value(2), value(40), value(3), value(1)]]
    },
    fraction: {
        addition: [[value(1, 5), value(1, 3), value(2, 5), value(1, 30)],
            [value(1, 8), value(1, 3), value(3, 8), value(1, 12)],
            [value(1, 10), value(1, 3), value(2, 10), value(1, 30)]],
        multiplication: [[value(2, 5), value(3, 7), value(5, 8), value(1, 8)],
            [value(3, 7), value(2, 3), value(7, 12), value(1, 5)],
            [value(2, 9), value(4, 7), value(3, 4), value(1, 7)]],
        distribution: [[value(5, 8), value(2, 5), value(1, 5), value(1, 10)],
            [value(4, 9), value(3, 8), value(1, 4), value(1, 12)],
            [value(3, 8), value(2, 3), value(1, 6), value(1, 10)]]
    },
    decimal: {
        addition: [[decimal(60), decimal(35), decimal(40), decimal(15)],
            [decimal(125), decimal(20), decimal(75), decimal(25)],
            [decimal(35), decimal(42), decimal(65), decimal(20)]],
        multiplication: [[decimal(250), decimal(70), decimal(40), decimal(25)],
            [decimal(125), decimal(60), decimal(80), decimal(15)],
            [decimal(50), decimal(35), decimal(200), decimal(20)]],
        distribution: [[decimal(250), decimal(40), decimal(80), decimal(20)],
            [decimal(125), decimal(80), decimal(160), decimal(25)],
            [decimal(50), decimal(80), decimal(140), decimal(15)]]
    }
} as const satisfies Record<'integer' | 'fraction' | 'decimal', Record<'addition' | 'multiplication' | 'distribution', readonly Frame[]>>;

const kinds: Record<Law, 'addition' | 'multiplication' | 'distribution' | 'division'> = {
    'commute-addends': 'addition', 'associate-addends': 'addition',
    'commute-after-subtraction': 'addition', 'associate-after-subtraction': 'addition',
    'commute-factors': 'multiplication', 'associate-factors': 'multiplication',
    'distribute-product': 'distribution', 'replace-division': 'division', 'distribute-quotient': 'division'
};

export function propertyFrames(profile: PropertyStrategyProfile): readonly Frame[] {
    const kind = kinds[profile.law];
    if (kind === 'division') return rationalDivisions.filter(([first]) => first.notation.kind === profile.divisor);
    if (profile.form !== 'rational') return evaluated[profile.form][kind];
    if (kind === 'addition') return rationalAddends;
    return kind === 'multiplication' ? rationalFactors : rationalProducts;
}

function opposite(input: Value): Value {
    return value(-input.value.numerator, input.value.denominator, input.notation.kind);
}

function reciprocal(input: Value): Value {
    return value(input.value.denominator, input.value.numerator);
}

type Syntax = ReturnType<typeof syntax>;

function syntax() {
    let serial = 0;
    const id = () => `n${++serial}`;
    return {
        number: (input: Value): Literal => ({id: id(), kind: 'number', ...input}),
        binary: (operation: Operation, left: Node, right: Node): Node => ({id: id(), kind: 'binary', operation, left, right}),
        group: (expression: Node): Node => ({id: id(), kind: 'group', expression})
    };
}

function pair({binary, number}: Syntax, operation: Operation, first: Value, second: Value): Node {
    return binary(operation, number(first), number(second));
}

function triple(s: Syntax, operation: Operation, [first, second, third]: Triple,
    grouping: 'flat' | 'left' | 'right'): Node {
    if (grouping === 'right') return s.binary(operation, s.number(first), s.group(pair(s, operation, second, third)));
    const inner = pair(s, operation, first, second);
    return s.binary(operation, grouping === 'left' ? s.group(inner) : inner, s.number(third));
}

function distribute(s: Syntax, factor: Value, first: Value, second: Value): Node {
    return s.binary('addition', pair(s, 'multiplication', factor, first), pair(s, 'multiplication', factor, second));
}

function factorSum(s: Syntax, factor: Value, first: Value, second: Value): Node {
    return s.binary('multiplication', s.number(factor), s.group(pair(s, 'addition', first, second)));
}

function buildStrategy(profile: PropertyStrategyProfile, [first, middle, last]: Triple) {
    const evaluate = (build: (s: Syntax) => Node) => buildExactNumericCalculation(build(syntax()), {
        domain: profile.form === 'integer' ? (profile.signed ? 'integer' : 'nonnegative-integer')
            : (profile.signed ? 'rational' : 'nonnegative-rational'),
        maximumAbsoluteValue: {numerator: profile.form === 'integer' ? 100 : 5, denominator: 1},
        maximumNodes: 7, maximumDepth: 4, maximumExponent: 0
    });
    const rewrite = (reason: Rewrite['reason'], build: (s: Syntax) => Node): Rewrite => ({reason, calculation: evaluate(build)});
    const strategy = (build: (s: Syntax) => Node, ...rewrites: [Rewrite, ...Rewrite[]]) => ({original: evaluate(build), rewrites});

    switch (profile.law) {
        case 'commute-addends':
        case 'commute-factors': {
            const operation = kinds[profile.law] === 'addition' ? 'addition' : 'multiplication';
            return strategy(s => triple(s, operation, [first, middle, last], 'flat'),
                rewrite('commutative', s => triple(s, operation, [first, last, middle], 'flat')));
        }
        case 'associate-addends':
        case 'associate-factors': {
            const operation = kinds[profile.law] === 'addition' ? 'addition' : 'multiplication';
            return strategy(s => triple(s, operation, [middle, first, last], 'left'),
                rewrite('associative', s => triple(s, operation, [middle, first, last], 'right')));
        }
        case 'commute-after-subtraction': {
            const subtrahend = opposite(middle);
            return {...strategy(s => s.binary('addition', pair(s, 'subtraction', first, subtrahend), s.number(last)),
                rewrite('add-opposite', s => triple(s, 'addition', [first, middle, last], 'flat')),
                rewrite('commutative', s => triple(s, 'addition', [first, last, middle], 'flat'))),
                inverse: {operation: 'addition', operand: subtrahend.value, value: middle.value} as const};
        }
        case 'associate-after-subtraction': {
            const subtrahend = opposite(last);
            return {...strategy(s => s.binary('subtraction', s.group(pair(s, 'addition', middle, first)), s.number(subtrahend)),
                rewrite('add-opposite', s => triple(s, 'addition', [middle, first, last], 'left')),
                rewrite('associative', s => triple(s, 'addition', [middle, first, last], 'right'))),
                inverse: {operation: 'addition', operand: subtrahend.value, value: last.value} as const};
        }
        case 'distribute-product':
            return strategy(s => factorSum(s, first, middle, last),
                rewrite('distributive', s => distribute(s, first, middle, last)));
        case 'replace-division': {
            const inverse = reciprocal(first);
            return {...strategy(s => pair(s, 'division', middle, first),
                rewrite('multiply-reciprocal', s => pair(s, 'multiplication', middle, inverse))),
                inverse: {operation: 'multiplication', operand: first.value, value: inverse.value} as const};
        }
        case 'distribute-quotient': {
            const inverse = reciprocal(first);
            return strategy(s => s.binary('division', s.group(pair(s, 'addition', middle, last)), s.number(first)),
                rewrite('multiply-reciprocal', s => factorSum(s, inverse, middle, last)),
                rewrite('distributive', s => distribute(s, inverse, middle, last)));
        }
    }
}

function operands(profile: PropertyStrategyProfile, [first, middle, last]: Frame): Triple {
    if (profile.form === 'rational' && profile.law === 'commute-after-subtraction') return [first, opposite(middle), last];
    if (profile.form === 'rational' || !profile.signed) return [first, middle, last];
    if (kinds[profile.law] === 'distribution') return [opposite(first), middle, last];
    if (kinds[profile.law] === 'multiplication') return [first, opposite(middle), last];
    return [opposite(first), middle, opposite(last)];
}

export function buildPropertyRelation(profile: PropertyStrategyProfile, frame: Frame): RationalPropertyRelationProblem {
    const relation = buildStrategy(profile, operands(profile, frame));
    const adjustment = frame[3];
    if (!adjustment) return {kind: 'rational-property-relations', ...relation};
    const result: ExactNumericValue = addAffineScalars(relation.original.finalValue, adjustment.value);
    return {kind: 'rational-property-relations', ...relation,
        continuation: {adjustment: {id: 'adjustment', kind: 'number', ...adjustment}, result}};
}
