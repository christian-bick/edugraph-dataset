import {quotientNumberProfiles} from './number-profiles.ts';
import {createCanonicalNumericRange} from '../../../lib/canonical-numeric-range.ts';
import {quotientRangePairs} from './numeric-domain.ts';
import {Area, Scope} from 'edugraph-ts';
import {describe, expect, it, vi} from 'vitest';
import {planCompatibility} from '../../../lib/compatibility.ts';
import {createLabelDependencyEvaluator} from '../../../lib/label-dependencies.ts';
import {enumerateDependencyAuditSelections} from '../../../lib/label-dependency-audit.ts';
import {getRandomState, setSeed} from '../../../lib/random.ts';
import * as randomModule from '../../../lib/random.ts';
import {normalizeSchemaChoices, resolveSchemaChoices} from '../../../lib/schema-choices.ts';
import {extractConfig, findSchemaFallbackContractIssues} from '../../../lib/utils.ts';
import {FractionQuotientModelGenerator} from './generator.ts';
import {fractionNotationPairs, numericProfiles, resolveNumericProfile} from './numeric-profiles.ts';
import {FractionQuotientModelGeneratorSchema as schema, spec} from './spec.ts';

const unitDivisor = [Scope.IntegerDividend, Scope.FractionDivisor, Scope.UnitFractions,
    Scope.NumbersWithoutNegatives];
const wholeSharing = [Area.Equation, Scope.IntegerDividend, Scope.IntegerDivisor,
    Scope.FractionQuotient, Scope.NumbersWithoutNegatives];
const requestCases = [
    [[Scope.FractionNumbers], 'fraction-as-quotient', ['proper', 'improper']],
    [[Scope.NumbersWithoutZero], 'fraction-as-quotient', ['proper', 'improper']],
    [[Scope.NumbersWithoutNegatives, Scope.NumbersWithoutZero], 'fraction-as-quotient', ['proper', 'improper']],
    [wholeSharing, 'whole-sharing-equation', ['zero', 'nonzero']],
    [unitDivisor, 'unit-divisor-basic', ['zero', 'nonzero']],
    [[Area.Multiplication, ...unitDivisor], 'unit-divisor-inverse', ['zero', 'nonzero']],
    [[Area.Equation, ...unitDivisor], 'unit-divisor-equation', ['zero', 'nonzero']]
] as const;

const planned = (request: readonly string[]) => {
    const result = planCompatibility({identity: {targetId: 'quotient-profile', generatorId: spec.generatorId, viewId: 'proof'},
        targetLabels: request, generatorLabels: spec.generalLabels, viewLabels: [], generatorRules: spec.compatibility,
        fields: normalizeSchemaChoices(schema, request, 'generator')});
    if (!result.supported) throw new Error(result.reason);
    const enumeration = enumerateDependencyAuditSelections(result.plan);
    expect(enumeration.status).toBe('complete');
    return enumeration.selections.map(selection => {
        const fields = Object.fromEntries(selection.choices.map(choice => [choice.field,
            result.plan.domains.find(domain => domain.owner === choice.owner && domain.field === choice.field)!
                .alternatives.find(alternative => alternative.id === choice.alternativeId)!.labels]));
        return resolveSchemaChoices(schema, request, fields);
    });
};

describe('fraction quotient finite numeric profiles', () => {
    it('declares valid standalone fallback bundles without reading a payload or consuming randomness', () => {
        expect(findSchemaFallbackContractIssues(schema)).toEqual([]);
        setSeed('pure-numeric-profile');
        const state = getRandomState();
        for (const [labels, value] of numericProfiles) expect(resolveNumericProfile([...labels])).toBe(value);
        expect(getRandomState()).toBe(state);
    });

    it.each(requestCases)('preserves the original %s route in direct and planned resolution', (request, relation, numeric) => {
        const resolved = planned(request);
        expect(new Set(resolved.map(item => item.config.numberProfile!.relation))).toEqual(new Set([relation]));
        expect(new Set(resolved.map(item => item.config.numberProfile!.numericProfile))).toEqual(new Set(numeric));
        for (let seed = 0; seed < 32; seed++) {
            setSeed(seed);
            const direct = extractConfig(schema, [...request]);
            expect(direct.config.numberProfile!.relation).toBe(relation);
            expect(numeric).toContain(direct.config.numberProfile!.numericProfile);
        }
    });

    it('retains all ten non-unit-dividend completions and twenty-three range bindings', () => {
        const resolved = planned([]);
        expect(new Set(resolved.map(({config: {numberProfile: profile}}) =>
            `${profile!.relation}:${profile!.numericProfile}:${profile!.upper}`)).size).toBe(23);
        expect(new Set(resolved.map(item => `${item.config.numberProfile!.relation}:${item.config.numberProfile!.numericProfile}`)).size).toBe(10);
        expect(new Set(resolved.map(item => item.config.numberProfile!.relation)).size).toBe(5);
    });

    it('partitions every original notation pair exactly once with its original conditional probability', () => {
        const seen = new Set<string>();
        for (const profile of ['proper', 'improper'] as const) {
            const pairs = fractionNotationPairs(profile);
            expect(pairs).toHaveLength(15);
            for (const [numerator, denominator] of pairs) {
                expect(numerator >= 1 && numerator <= 6 && denominator >= 2 && denominator <= 6).toBe(true);
                expect(numerator < denominator).toBe(profile === 'proper');
                const key = `${numerator}/${denominator}`;
                expect(seen.has(key)).toBe(false); seen.add(key);
                expect(1 / pairs.length).toBeCloseTo((1 / 30) / (15 / 30), 14);
            }
        }
        expect(seen.size).toBe(30);
    });

    it('retains every original whole-sharing and unit-divisor draw path in exactly one zero profile', () => {
        const generator = new FractionQuotientModelGenerator();
        const draw = (config: Parameters<typeof generator.generate>[0], randomValues: number[]) => {
            const mock = vi.spyOn(randomModule, 'random').mockImplementation(() => {
                const value = randomValues.shift();
                if (value === undefined) throw new Error('Unexpected extra mathematical draw');
                return value;
            });
            try { return generator.generate(config).data; } finally { mock.mockRestore(); }
        };
        for (const relationProfile of ['whole-sharing-equation', 'unit-divisor-basic',
            'unit-divisor-inverse', 'unit-divisor-equation'] as const) {
            const sharing = relationProfile === 'whole-sharing-equation';
            const minSecond = sharing ? 1 : 2;
            for (let count = 0; count <= 6; count++) for (let second = minSecond; second <= 6; second++) {
                for (const materialDraw of [0.25, 0.75]) {
                    const numericProfile = count === 0 ? 'zero' : 'nonzero';
                    const max = sharing ? Math.max(count, second) : count === 0 ? 1 : count * second;
                    const range = createCanonicalNumericRange([5, 10, 20, 100].find(upper => max <= upper)!);
                    const pairs = quotientRangePairs(sharing ? 'whole-sharing' : 'unit-divisor', numericProfile, range);
                    const index = pairs.findIndex(pair => pair[0] === count && pair[1] === second);
                    expect(index).toBeGreaterThanOrEqual(0);
                    const selection = quotientNumberProfiles.find(({value}) => value.relation === relationProfile
                        && value.upper === range.max && value.numericProfile === numericProfile
                        && value.pairs.some(([a, b]) => a === count && b === second))!;
                    const profileIndex = selection.value.pairs.findIndex(([a, b]) => a === count && b === second);
                    expect(selection.mass / selection.value.pairs.length).toBeCloseTo(1 / pairs.length, 14);
                    const current = draw({numberProfile: selection.value}, [(profileIndex + 0.5) / selection.value.pairs.length, materialDraw]);
                    expect(current.dividend).toEqual({numerator: count, denominator: 1});
                    expect(current.divisor).toEqual(sharing
                        ? {numerator: second, denominator: 1} : {numerator: 1, denominator: second});
                    expect(current.quotient).toEqual(sharing
                        ? {numerator: count, denominator: second} : {numerator: count * second, denominator: 1});
                    expect(current.story.material).toBe(materialDraw < 0.5 ? 'ribbon' : 'rope');
                }
            }
        }
    });

    it('keeps every admitted profile claim true for the original operands, quotient and witnesses', () => {
        const generator = new FractionQuotientModelGenerator(), evaluator = createLabelDependencyEvaluator();
        for (const request of requestCases) for (const resolved of planned(request[0])) {
            const evaluation = evaluator.evaluate([...spec.generalLabels, ...resolved.resolvedLabels]);
            expect(evaluation.conflicts).toEqual([]);
            expect(evaluation.assessments.filter(item => ['numberKind', 'sign', 'zero', 'fractionMagnitude',
                'operandCount', 'operandDigits'].includes(item.facet)).every(item => item.status === 'satisfied')).toBe(true);
            for (let seed = 0; seed < 64; seed++) {
                setSeed(seed);
                const {data} = generator.generate(resolved.config);
                const numeric = resolved.config.numberProfile!.numericProfile;
                const involved = [data.dividend, data.divisor, data.quotient,
                    ...Object.values(data.inverse), ...Object.values(data.equationWitness ?? {}),
                    ...Object.values(data.multiplicationWitness ?? {})];
                expect(involved.some(value => value.numerator === 0)).toBe(numeric === 'zero');
                expect(involved.every(value => value.numerator >= 0)).toBe(true);
                if (numeric === 'proper' || numeric === 'improper') {
                    expect(data.orientation).toBe('whole-by-whole');
                    expect(data.quotient.numerator < data.quotient.denominator).toBe(numeric === 'proper');
                }
            }
        }
    });

    it('rejects profile combinations that change original operand roles or make unsupported zero claims', () => {
        const generator = new FractionQuotientModelGenerator();
        const profile = quotientNumberProfiles[0]!.value;
        expect(() => generator.generate({numberProfile: {...profile, numericProfile: 'zero'}})).toThrow(/admitted/);
        expect(() => generator.generate({numberProfile: {...profile, relation: 'unit-dividend-basic'} as never})).toThrow(/admitted/);
    });
});
