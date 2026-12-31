import {Ability, Area, Scope} from 'edugraph-ts';
import {describe, expect, it} from 'vitest';
import {planCompatibility} from '../../../lib/compatibility.ts';
import {enumerateDependencyAuditSelections} from '../../../lib/label-dependency-audit.ts';
import {createLabelDependencyEvaluator} from '../../../lib/label-dependencies.ts';
import {getRandomState, setSeed} from '../../../lib/random.ts';
import {normalizeSchemaChoices, resolveSchemaChoices} from '../../../lib/schema-choices.ts';
import {findSchemaFallbackContractIssues, generateWithLabels} from '../../../lib/utils.ts';
import {CurrencyArithmeticGenerator} from './generator.ts';
import {coinDenominations, CurrencyArithmeticGeneratorSchema, spec} from './spec.ts';
import {currencyProfiles} from './range-profile.ts';

const representations = [
    {name: 'banknotes', labels: [Scope.Banknotes, Scope.MajorDenomination]},
    ...coinDenominations.flatMap(denomination => [
        {name: `coins ${denomination}`, labels: [Scope.Coins, denomination]},
        {name: `mixed ${denomination}`, labels: [Scope.Coins, Scope.Banknotes, Scope.MajorDenomination, denomination]}
    ])
];

function plan(labels: string[]) {
    return planCompatibility({
        identity: {targetId: 'currency-test', generatorId: 'currency-arithmetic', viewId: 'currency-word-problem'},
        targetLabels: labels,
        generatorLabels: spec.generalLabels ?? [],
        viewLabels: [Ability.TextualReception, Scope.ArabicNumerals, Scope.Base10],
        fields: normalizeSchemaChoices(CurrencyArithmeticGeneratorSchema, labels, 'generator'),
        generatorRules: spec.compatibility
    });
}

describe('CurrencyArithmeticGenerator spec', () => {
    it.each([
        [Scope.QuarterDenomination, 25],
        [Scope.TenthDenomination, 10],
        [Scope.TwentiethDenomination, 5],
        [Scope.HundredthDenomination, 1]
    ] as const)('resolves %s coin values', (denomination, cents) => {
        setSeed(4);
        const problem = generateWithLabels(new CurrencyArithmeticGenerator(), [
            Scope.Dollar,
            Scope.SingleStep,
            Scope.Coins,
            denomination,
            Area.Addition,
            Ability.TextualReception
        ])!;

        expect(problem.data.amounts.flatMap(amount => amount.items).every(item => item.denominationCents === cents)).toBe(true);
        expect(problem.labels).toEqual(expect.arrayContaining([Scope.Coins, denomination, Area.Addition]));
    });

    it('resolves a banknote-only subtraction without inventing a coin denomination', () => {
        setSeed(7);
        const problem = generateWithLabels(new CurrencyArithmeticGenerator(), [
            Scope.Dollar,
            Scope.SingleStep,
            Scope.Banknotes,
            Scope.MajorDenomination,
            Area.Subtraction,
            Ability.TextualReception
        ])!;

        expect(problem.data.operation).toBe('subtraction');
        expect(problem.data.amounts.flatMap(amount => amount.items).every(item => item.kind === 'banknote')).toBe(true);
        for (const denomination of [
            Scope.QuarterDenomination,
            Scope.TenthDenomination,
            Scope.TwentiethDenomination,
            Scope.HundredthDenomination
        ]) {
            expect(problem.labels).not.toContain(denomination);
        }
    });

    it.each([Area.Addition, Area.Subtraction])('does not parameterize quantity invariants for %s', operation => {
        const labels = [Scope.Dollar, Scope.SingleStep, Scope.Coins, Scope.Banknotes,
            Scope.MajorDenomination, Scope.QuarterDenomination, operation, Ability.TextualReception];
        const generator = new CurrencyArithmeticGenerator();
        setSeed('currency-invariant-resolution');
        const original = generateWithLabels(generator, labels);
        const originalState = getRandomState();
        setSeed('currency-invariant-resolution');
        const explicit = generateWithLabels(generator, [...labels, Scope.NumbersWithoutNegatives, Scope.NumbersWithoutZero]);
        expect(explicit).toEqual(original);
        expect(getRandomState()).toBe(originalState);
    });

    it('resolves monetary ranges with both widths and preserves each original band weight', () => {
        expect(findSchemaFallbackContractIssues(CurrencyArithmeticGeneratorSchema)).toEqual([]);
        expect(spec.generalLabels).not.toContain(Scope.IntegerNumbers);
        const bands = new Map<string, number>();
        for (const {labels, value, weight} of currencyProfiles) {
            const {operation, useBanknotes, coinCents, range} = value;
            const key = [operation, useBanknotes, coinCents, range.min, range.max].join('/');
            bands.set(key, (bands.get(key) ?? 0) + weight);
            const {config} = resolveSchemaChoices(CurrencyArithmeticGeneratorSchema, labels, {profile: labels});
            expect(config.profile).toEqual(value);
        }
        expect(bands.size).toBe(31);
        for (const mass of bands.values()) expect(mass).toBeCloseTo(1);
    });

    it.each(representations)('declares both widths for integer inputs of $name in both operations', profile => {
        for (const operation of [Area.Addition, Area.Subtraction]) {
            const result = plan([operation, ...profile.labels]);
            if (!result.supported) throw new Error('Currency profile must remain admitted.');
            const enumeration = enumerateDependencyAuditSelections(result.plan);
            expect(enumeration.status).toBe('complete');
            const mixed = profile.labels.includes(Scope.Coins) && profile.labels.includes(Scope.Banknotes);
            for (const {labels} of enumeration.selections) {
                expect(labels.includes(Scope.IntegerNumbers)).toBe(!mixed);
                expect(labels).not.toContain(Scope.DecimalNumbers);
                expect(labels.filter(label => label.endsWith('SmallestOperand'))).toHaveLength(mixed ? 0 : 1);
                expect(labels.filter(label => label.endsWith('LargestOperand'))).toHaveLength(mixed ? 0 : 1);
                expect(createLabelDependencyEvaluator().evaluate(labels).conflicts).toEqual([]);
            }
        }
    });

    it.each([Area.Addition, Area.Subtraction])('supports both displayed largest widths for quarters in %s', operation => {
        for (const width of [Scope.SingleDigitLargestOperand, Scope.TwoDigitLargestOperand]) {
            const input = [operation, Scope.Coins, Scope.QuarterDenomination, Scope.IntegerNumbers, width];
            const {data, labels} = generateWithLabels(new CurrencyArithmeticGenerator(), input)!;
            expect(labels).toContain(Scope.TwoDigitSmallestOperand);
            if (width === Scope.SingleDigitLargestOperand) expect(data.amounts.map(a => a.totalCents)).toEqual([100, 75]);
            else expect(data.amounts.every(a => a.totalCents < 100)).toBe(true);
        }
    });

    it.each([
        [Area.Subtraction, Scope.Coins, Scope.Banknotes, Scope.QuarterDenomination, Scope.IntegerNumbers],
        [Area.Subtraction, Scope.Coins, Scope.QuarterDenomination, Scope.SingleDigitSmallestOperand],
        [Area.Addition, Scope.Coins, Scope.HundredthDenomination, Scope.TwoDigitLargestOperand],
        [Area.Addition, Scope.Coins, Scope.TenthDenomination, Scope.SingleDigitSmallestOperand]
    ])('rejects unsupported integer or width claims in %j', (...labels) => {
        expect(plan(labels).supported).toBe(false);
    });
});
