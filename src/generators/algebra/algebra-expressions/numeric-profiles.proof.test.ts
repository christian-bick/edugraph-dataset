import {Area, Scope} from 'edugraph-ts';
import {describe, expect, it} from 'vitest';
import {getRandomState, setSeed} from '../../../lib/random.ts';
import {extractConfig} from '../../../lib/utils.ts';
import type {ExactSymbolicExpressionNode as Node} from '../../../types/problems.ts';
import {AlgebraExpressionsGenerator} from './generator.ts';
import {inputsMeetNumericProfile, numericProfileBundles, profilesForRelation} from './numeric-profiles.ts';
import {AlgebraExpressionsGeneratorSchema as schema} from './spec.ts';
import {numericExpressionCaseCount, numericExpressionRangeProfiles} from './numeric-domain.ts';

const numericRelations = ['numeric-terms', 'numeric-factors', 'numeric-sum', 'numeric-product',
    'numeric-quotient', 'numeric-grouped'] as const;
type Rational = readonly [bigint, bigint];
const reduce = (n: bigint, d: bigint): Rational => {
    const sign = d < 0n ? -1n : 1n;
    let a = n < 0n ? -n : n, b = d < 0n ? -d : d;
    while (b) [a, b] = [b, a % b];
    return [n * sign / a, d * sign / a];
};
/** Read displayed literals without evaluating the expression being classified. */
function literals(node: Node): Rational[] {
    if (node.kind === 'number') return [[BigInt(node.value.numerator), BigInt(node.value.denominator)]];
    if (node.kind === 'variable') throw new Error('A numeric frame must expose every substituted value');
    if (node.kind === 'group') return literals(node.expression);
    if (node.kind === 'negation') return literals(node.operand);
    if (node.kind === 'power') throw new Error('Structural numeric frames have no powers');
    return [...literals(node.left), ...literals(node.right)];
}

/** Evaluate only a complete signed component whose structural role is assessed. */
function signedComponent(node: Node): Rational {
    if (node.kind === 'number') return [BigInt(node.value.numerator), BigInt(node.value.denominator)];
    if (node.kind === 'variable' || node.kind === 'power') throw new Error('Expected a numeric signed term');
    if (node.kind === 'group') return signedComponent(node.expression);
    if (node.kind === 'negation') { const [n, d] = signedComponent(node.operand); return [-n, d]; }
    const [a, b] = signedComponent(node.left), [c, d] = signedComponent(node.right);
    return node.operation === 'addition' ? reduce(a * d + c * b, b * d)
        : node.operation === 'subtraction' ? reduce(a * d - c * b, b * d)
            : node.operation === 'multiplication' ? reduce(a * c, b * d) : reduce(a * d, b * c);
}

const expectedPartitions = {
    'numeric-terms': {2: 960, 3: 15360},
    'numeric-factors': {1: 7680, 2: 960, 3: 7680},
    'numeric-sum': {1: 7680, 2: 960, 3: 7680},
    'numeric-product': {1: 7680, 2: 960, 3: 7680},
    'numeric-quotient': {1: 7680, 3: 8640},
    'numeric-grouped': {1: 7680, 2: 960, 3: 7680}
} as const;

describe('algebra numeric-frame and visible-domain profiles', () => {
    it('partitions all 97,920 numeric expression paths uniquely by visible sign and zero', () => {
        let completeDomain = 0;
        for (const relation of numericRelations) {
            const domain = profilesForRelation(relation), counts = new Map(domain.map(profile => [profile, 0]));
            let total = 0;
            for (let a = 2; a <= 9; a++) for (let b = 1; b <= 6; b++) for (let c = 1; c <= 5; c++) {
                for (let n = -8; n <= 8; n++) for (let d = 1; d <= 4; d++) {
                    const inputs = {a, b, c, input: {numerator: n, denominator: d}};
                    const admitted = domain.filter(profile => inputsMeetNumericProfile(relation, inputs, profile));
                    if (admitted.length !== 1) throw new Error(`Nonunique partition: ${relation}/${JSON.stringify(inputs)}`);
                    counts.set(admitted[0], counts.get(admitted[0])! + 1); total++;
                }
            }
            expect(total).toBe(16320);
            completeDomain += total;
            expect(Object.fromEntries(counts)).toEqual(expectedPartitions[relation]);
            for (const count of counts.values()) expect(count / total).toBeGreaterThanOrEqual(1 / 100);
        }
        expect(completeDomain).toBe(97920);
    });

    it('guarantees its claims over displayed literals and the complete signed additive components', () => {
        const generator = new AlgebraExpressionsGenerator();
        for (const relation of numericRelations) for (const numericProfile of profilesForRelation(relation)) {
            for (let seed = 0; seed < 24; seed++) {
                setSeed(seed);
                const ranges = numericExpressionRangeProfiles.filter(profile => numericExpressionCaseCount(relation, numericProfile, profile.range));
                const {data} = generator.generate({power: 'none', frame: {
                    relation, numericProfile, range: ranges[seed % ranges.length]!.range,
                    divisor: relation === 'numeric-quotient' ? 'integer' : undefined
                }})!;
                const participating = literals(data.structuralExpression.expression);
                const primary = data.structuralRelations[0];
                if (primary.kind === 'additive-components') {
                    for (const term of primary.terms) participating.push(signedComponent(term.signedExpression));
                }
                expect(participating.some(([n]) => n < 0n)).toBe(numericProfile > 2);
                expect(participating.some(([n]) => n === 0n)).toBe(numericProfile % 2 === 0);
            }
        }
    });

    it('ignores the original cancellation subtotal while preserving genuine zero literal and signed-term evidence', () => {
        const original = {a: 2, b: 2, c: 4, input: {numerator: -3, denominator: 2}};
        expect(inputsMeetNumericProfile('numeric-terms', original, 3)).toBe(true);
        expect(inputsMeetNumericProfile('numeric-terms', original, 4)).toBe(false);
        expect(inputsMeetNumericProfile('numeric-terms', {...original, input: {numerator: 3, denominator: 2}}, 3)).toBe(true);
        expect(inputsMeetNumericProfile('numeric-terms', {...original, input: {numerator: 0, denominator: 2}}, 2)).toBe(true);
    });

    it('uses the writer visible rational domain and its explicit zero restriction instead of a hidden assignment', () => {
        const generator = new AlgebraExpressionsGenerator();
        for (const numericProfile of [3, 4] as const) for (let seed = 0; seed < 32; seed++) {
            setSeed(seed);
            const {data} = generator.generate({power: 'none', frame: {relation: 'plain', numericProfile}})!;
            expect(data.symbols[0].domain).toEqual({kind: 'rational', lower: null, upper: null, excludedValues: []});
            expect(data.expression.kind === 'binary' && data.expression.operation === 'division').toBe(numericProfile === 3);
            expect(data.restrictions.length).toBe(numericProfile === 3 ? 1 : 0);
        }
    });

    it('keeps every symbolic configuration on its original unrestricted profile without reading hidden bindings', () => {
        for (const relation of ['symbolic-terms', 'symbolic-factors', 'symbolic-coefficient', 'symbolic-sum',
            'symbolic-product', 'symbolic-quotient', 'symbolic-grouped']) {
            expect(profilesForRelation(relation)).toEqual([0]);
        }
        expect(() => extractConfig(schema, [Area.AlgebraicExpression, Area.Term, ...numericProfileBundles[0]])).toThrow();
        const unresolved = extractConfig(schema, [Area.AlgebraicExpression, Area.Term]);
        expect(unresolved.config.frame!.numericProfile).toBe(0);
        expect(unresolved.resolvedLabels).not.toContain(Scope.NumbersWithoutZero);
        expect(unresolved.resolvedLabels).not.toContain(Scope.NumbersWithZero);
    });

    it('excludes generic polarity claims in every algebraic context, including the writer and quotient', () => {
        const quotient = [Area.AlgebraicExpression, Area.Division];
        expect(extractConfig(schema, quotient).config.frame!.numericProfile).toBe(0);
        for (const context of [[Area.AlgebraicExpression, Area.Term],
            [Area.AlgebraicExpression, Scope.RationalNumbers], quotient,
            [Area.AlgebraicExpression, Area.NumericSubstitution],
            [Area.AlgebraicExpression, Area.AlgebraicModeling]]) {
            expect(extractConfig(schema, context).config.frame!.numericProfile).toBe(0);
            for (const claims of [[Scope.NumbersWithZero], [Scope.NumbersWithNegatives],
                [Scope.NumbersWithoutNegatives], [Scope.NumbersWithoutZero], ...numericProfileBundles]) {
                expect(() => extractConfig(schema, [...context, ...claims])).toThrow();
            }
        }
        setSeed('pure-symbolic-quotient'); const state = getRandomState();
        expect(extractConfig(schema, quotient).config.frame!.numericProfile).toBe(0);
        expect(getRandomState()).toBe(state);
    });

    it('resolves purely and rejects a missing or incompatible mathematical profile', () => {
        setSeed('pure-algebra-profile'); const state = getRandomState();
        expect(extractConfig(schema, [Area.ArithmeticExpression, Area.Addition, ...numericProfileBundles[0],
            Scope.NumbersSmaller5]).config.frame!.numericProfile).toBe(1);
        expect(getRandomState()).toBe(state);
        const generator = new AlgebraExpressionsGenerator();
        expect(() => generator.generate({power: 'none', frame: {relation: 'numeric-sum'} as never})).toThrow(/numericProfile/);
        for (const relation of numericRelations.filter(relation => relation !== 'numeric-quotient')) {
            expect(() => generator.generate({power: 'none', frame: {relation, numericProfile: 4}})).toThrow(/supported expression relation/);
        }
        expect(() => generator.generate({power: 'none', frame: {relation: 'numeric-quotient', numericProfile: 2}})).toThrow();
        expect(() => generator.generate({power: 'none', frame: {relation: 'symbolic-sum', numericProfile: 1}})).toThrow();
    });
});
