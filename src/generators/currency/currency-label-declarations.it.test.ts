import {fileURLToPath} from 'node:url';
import {Area, Scope} from 'edugraph-ts';
import {beforeAll, describe, expect, it} from 'vitest';
import {computeSampleKey, computeSampleSeed} from '../../lib/generation.ts';
import {enumerateDependencyAuditSelections} from '../../lib/label-dependency-audit.ts';
import {createLabelDependencyEvaluator} from '../../lib/label-dependencies.ts';
import {matchTarget} from '../../lib/matching.ts';
import {loadGeneratorModelCatalog, loadViewModelCatalog} from '../../lib/model-catalog.ts';
import {generatePlannedDraw, resolvePlannedConfigurations} from '../../lib/planned-generation.ts';
import {getRandomState} from '../../lib/random.ts';
import {spec as currencySource} from '../../spec/ccss/grade-02.ts';
import type {CurrencyArithmeticProblem} from '../../types/problems.ts';
import {currencyStory, formatCurrency} from '../../visuals/views/currency/currency-word-problem/helpers.ts';
import {CurrencyArithmeticGenerator} from './currency-arithmetic/generator.ts';

const generatorId = 'currency-arithmetic';
const viewId = 'currency-word-problem';
const targets = currencySource.filter(target => target.id.startsWith('2.MD.C.8-currency-word-problems~'));
const quantityLabels = [Scope.NumbersWithoutNegatives, Scope.NumbersWithoutZero];
const notationLabels = [Scope.ArabicNumerals, Scope.Base10, Scope.DecimalNumbers];
const integerLabels = [Scope.IntegerNumbers, Scope.SingleDigitSmallestOperand, Scope.SingleDigitLargestOperand,
    Scope.TwoDigitLargestOperand, Scope.TwoDigitSmallestOperand];
let generator: Awaited<ReturnType<typeof loadGeneratorModelCatalog>>[number];
let view: Awaited<ReturnType<typeof loadViewModelCatalog>>[number];

beforeAll(async () => {
    const [generators, views] = await Promise.all([
        loadGeneratorModelCatalog(undefined, undefined, new Map([
            [generatorId, fileURLToPath(new URL('./currency-arithmetic/spec.ts', import.meta.url))]
        ])),
        loadViewModelCatalog(undefined, undefined, new Map([
            [viewId, fileURLToPath(new URL('../../visuals/views/currency/currency-word-problem/spec.ts', import.meta.url))]
        ]))
    ]);
    generator = generators.find(entry => entry.generatorId === generatorId)!;
    view = views.find(entry => entry.viewId === viewId)!;
});

describe('currency declarations on existing Grade 2 word-problem targets', () => {
    it('covers all 18 targets and 35 selections with both width obligations on the 10 integer targets', () => {
        expect(targets).toHaveLength(18);
        const evaluator = createLabelDependencyEvaluator();
        let missing = 0;
        const digitTargets = new Set<string>();
        let digitSelections = 0;
        let selectionCount = 0;
        let rangeDeferrals = 0;
        for (const target of targets) {
            const originalLabels = [...target.labels];
            const matched = matchTarget(target, generator, view);
            if (!matched.matched) throw new Error(`Existing target stopped matching: ${target.id}: ${matched.reason}`);
            expect(target.labels).toEqual(originalLabels);
            const enumeration = enumerateDependencyAuditSelections(matched.plan);
            expect(enumeration.status).toBe('complete');
            const banknotes = target.labels.includes(Scope.Banknotes) && !target.labels.includes(Scope.Coins);
            const pennies = target.labels.includes(Scope.HundredthDenomination) && !target.labels.includes(Scope.Banknotes);
            const nickels = target.labels.includes(Scope.TwentiethDenomination) && !target.labels.includes(Scope.Banknotes);
            const addition = target.labels.includes(Area.Addition);
            const dimeSubtraction = !addition && target.labels.includes(Scope.TenthDenomination) && !target.labels.includes(Scope.Banknotes);
            const mixed = target.labels.includes(Scope.Banknotes) && target.labels.includes(Scope.Coins);
            const quarter = target.labels.includes(Scope.QuarterDenomination);
            expect(enumeration.selections).toHaveLength(banknotes ? addition ? 2 : 1 : pennies ? addition ? 3 : 2
                : nickels ? addition ? 3 : 5 : !mixed && quarter && addition ? 3 : dimeSubtraction || !mixed ? 2
                    : addition && !quarter && !target.labels.includes(Scope.TenthDenomination) ? 2 : 1);
            for (const {labels: selected} of enumeration.selections) {
                const integer = selected.includes(Scope.IntegerNumbers);
                expect(selected).toContain(Scope.DecimalNumbers);
                const evaluation = evaluator.evaluate(selected);
                expect(evaluation.context.status).toBe('eligible');
                expect(evaluation.errors).toEqual([]);
                expect(evaluation.conflicts).toEqual([]);
                const gaps = evaluation.assessments.filter(assessment => assessment.status === 'missing');
                expect(gaps).toEqual([]);
                rangeDeferrals += gaps.filter(gap => gap.facet === 'range').length;
                missing += gaps.filter(gap => gap.facet !== 'range').length;
                for (const [family, facet] of [['SmallestOperand', 'smallestOperandDigits'],
                    ['LargestOperand', 'largestOperandDigits']] as const) {
                    expect(evaluation.assessments.some(assessment => assessment.facet === facet)).toBe(integer);
                    if (integer) {
                        const withoutWidth = evaluator.evaluate(selected.filter(label => !label.endsWith(family)));
                        expect(withoutWidth.assessments.filter(item => item.status === 'missing').map(item => item.facet))
                            .toEqual([facet]);
                    }
                }
                if (integer) {
                    digitTargets.add(target.id);
                    digitSelections++;
                }
                selectionCount++;
            }
        }
        expect(missing).toBe(0);
        expect(digitTargets.size).toBe(10);
        expect(digitSelections).toBe(25);
        expect(selectionCount).toBe(35);
        expect(rangeDeferrals).toBe(0);
    });

    it('keeps quantity and notation invariants separate from the conditional integer declarations', () => {
        for (const label of quantityLabels) {
            expect(generator.generalLabels).toContain(label);
            expect(view.generalLabels).not.toContain(label);
        }
        for (const label of notationLabels) {
            expect(view.generalLabels).toContain(label);
            expect(generator.generalLabels).not.toContain(label);
        }
        expect(generator.generalLabels).not.toContain(Scope.IntegerNumbers);
        expect(view.generalLabels).not.toContain(Scope.IntegerNumbers);
        expect(generator.labels).not.toContain(Scope.DecimalNumbers);
        expect(view.schema).toEqual({});
    });

    it.each(targets)('replays the selected equation, amount widths and randomness for $id', target => {
        const after = matchTarget(target, generator, view);
        if (!after.matched) throw new Error(`Currency target stopped matching: ${target.id}`);
        const producer = new CurrencyArithmeticGenerator();
        for (const mode of ['question', 'solution'] as const) for (let instanceIdx = 0; instanceIdx < 12; instanceIdx++) {
            const sampleKey = computeSampleKey({...after.plan.identity, split: 'train', mode, instanceIdx});
            const seed = computeSampleSeed(sampleKey, 1);
            const origin = {sampleKey, seed, attempt: 1, generatorSchema: generator.schema!, viewSchema: view.schema};
            const input = {...origin, generator: producer, plan: after.plan};
            const currentConfig = resolvePlannedConfigurations(input);
            expect(resolvePlannedConfigurations(input)).toEqual(currentConfig);
            const currentDraw = generatePlannedDraw(input);
            const state = getRandomState();
            expect(generatePlannedDraw(input)).toEqual(currentDraw);
            expect(getRandomState()).toBe(state);
            const data = currentDraw.stub!.data as CurrencyArithmeticProblem;
            const amounts = data.amounts.map(amount => amount.totalCents).sort((a, b) => a - b);
            const values = amounts.map(cents => cents < 100 ? cents : cents / 100);
            const expected = values.every(Number.isInteger) ? [Scope.IntegerNumbers,
                values[0]! < 10 ? Scope.SingleDigitSmallestOperand : Scope.TwoDigitSmallestOperand,
                values[1]! < 10 ? Scope.SingleDigitLargestOperand : Scope.TwoDigitLargestOperand] : [];
            expect(new Set(currentDraw.labels.filter(label => integerLabels.includes(label as Scope)))).toEqual(new Set(expected));
            expect(currentDraw.labels).toContain(Scope.DecimalNumbers);
            expect(data.answerCents).toBeGreaterThan(0);
            const forceDollars = data.amounts.some(amount => amount.items.some(item => item.kind === 'banknote'));
            const displayValues = [...data.amounts.map(amount => amount.totalCents),
                ...(mode === 'solution' ? [data.answerCents] : [])];
            for (const cents of displayValues) {
                const display = formatCurrency(cents, forceDollars);
                expect(display).toMatch(/^(?:\d+¢|\$\d+(?:\.\d{2})?)$/);
                const displayedCents = display.endsWith('¢')
                    ? Number(display.slice(0, -1)) : Math.round(Number(display.slice(1)) * 100);
                expect(displayedCents).toBe(cents);
                expect(displayedCents).toBeGreaterThan(0);
            }
            for (const amount of data.amounts) {
                expect(currencyStory(data)).toContain(formatCurrency(amount.totalCents, forceDollars));
            }
            for (const amount of data.amounts) {
                expect(amount.totalCents).toBeGreaterThan(0);
                for (const item of amount.items) {
                    expect(item.count).toBeGreaterThan(0);
                    expect(item.denominationCents).toBeGreaterThan(0);
                }
            }
        }
    });
});
