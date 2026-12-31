import {beforeAll, describe, expect, it, vi} from 'vitest';
import {fileURLToPath} from 'node:url';
import {Ability, Area, Scope} from 'edugraph-ts';
import {loadGeneratorModelCatalog, loadViewModelCatalog} from '../../lib/model-catalog.ts';
import {matchTarget} from '../../lib/matching.ts';
import {computeSampleKey, computeSampleSeed} from '../../lib/generation.ts';
import {bindingsForSelection, generatePlannedDraw} from '../../lib/planned-generation.ts';
import {createGenerationSelectionReceipt} from '../../lib/compatibility.ts';
import {resolveSchemaChoices} from '../../lib/schema-choices.ts';
import {extractSchemaLabels} from '../../lib/utils.ts';
import {arithmeticOperations, resolveDeclaredOperation} from '../arithmetic/helpers.ts';
import {enumerateDependencyAuditSelections} from '../../lib/label-dependency-audit.ts';
import {createLabelDependencyEvaluator} from '../../lib/label-dependencies.ts';
import {assessLabelDependencyCoverage} from '../../lib/label-dependency-coverage.ts';
import {resolveCanonicalRangeFromLabels} from '../../lib/canonical-range-labels.ts';
import {hasCanonicalRangeWitness, type CanonicalNumericRange} from '../../lib/canonical-numeric-range.ts';
import * as randomSource from '../../lib/random.ts';
import type {MeasurementWordProblem, MeasurementWordProblemValue} from '../../types/problems.ts';
import {spec as measurementStorySource} from '../../spec/ccss/grade-04.ts';
import {MeasurementWordProblemsGenerator} from './measurement-word-problems/generator.ts';
import {resolveMeasurementNumberKind} from './measurement-word-problems/range-profile.ts';
import {buildMeasurementWordProblemPresentation, isValidMeasurementWordProblem} from '../../visuals/views/measurement/measurement-word-problem-same-unit/helpers.ts';

const generatorId = 'measurement-word-problems';
const viewId = 'measurement-word-problem-same-unit';
const targets = measurementStorySource.filter(target => target.id.startsWith('4.MD.A.2-measurement-word-problems~'));
const quantityLabels = [Scope.NumbersWithoutNegatives, Scope.NumbersWithoutZero];
const notationLabels = [Scope.ArabicNumerals, Scope.Base10];
let generator: Awaited<ReturnType<typeof loadGeneratorModelCatalog>>[number];
let view: Awaited<ReturnType<typeof loadViewModelCatalog>>[number];

beforeAll(async () => {
    const [generators, views] = await Promise.all([
        loadGeneratorModelCatalog(undefined, undefined, new Map([
            [generatorId, fileURLToPath(new URL('./measurement-word-problems/spec.ts', import.meta.url))]
        ])),
        loadViewModelCatalog(undefined, undefined, new Map([
            [viewId, fileURLToPath(new URL('../../visuals/views/measurement/measurement-word-problem-same-unit/spec.ts', import.meta.url))]
        ]))
    ]);
    generator = generators.find(entry => entry.generatorId === generatorId)!;
    view = views.find(entry => entry.viewId === viewId)!;
});

const exactDisplay = (text: string): MeasurementWordProblemValue => {
    const token = text.match(/\d+(?:[./]\d+)?/)?.[0];
    expect(token).toBeDefined();
    if (token!.includes('/')) {
        const [numerator, denominator] = token!.split('/').map(Number);
        return {numerator, denominator};
    }
    const places = token!.split('.')[1]?.length ?? 0;
    return {numerator: Number(token!.replace('.', '')), denominator: 10 ** places};
};

const expectSameQuantity = (actual: MeasurementWordProblemValue, expected: MeasurementWordProblemValue) => {
    expect(BigInt(actual.numerator) * BigInt(expected.denominator))
        .toBe(BigInt(expected.numerator) * BigInt(actual.denominator));
};

const expectPositiveQuantityPresentation = (data: MeasurementWordProblem, mode: 'question' | 'solution') => {
    expect(isValidMeasurementWordProblem(data)).toBe(true);
    const quantities = data.operands.map(operand => operand.role === 'measured'
        ? operand.value : {numerator: operand.count, denominator: 1});
    for (const value of [...quantities, data.answer]) {
        expect(Number.isSafeInteger(value.numerator)).toBe(true);
        expect(Number.isSafeInteger(value.denominator)).toBe(true);
        expect(value.numerator).toBeGreaterThan(0);
        expect(value.denominator).toBeGreaterThan(0);
    }
    if (data.numberKind === 'fraction') {
        const measuredValues = data.operands.flatMap(operand => operand.role === 'measured' ? [operand.value] : []);
        for (const value of [...measuredValues, data.answer]) {
            expect(value.numerator).toBeLessThan(value.denominator);
        }
        for (const operand of data.operands) {
            if (operand.role === 'group-count') expect(operand.count).toBeGreaterThan(1);
        }
    }
    if (data.operation === 'division') {
        expect(data.operands[1].role).toBe('group-count');
        const divisor = quantities[1];
        expect(divisor.denominator).toBe(1);
        expect(divisor.numerator).toBeGreaterThan(1);
        expect(divisor.numerator).toBeLessThan(10);
    }
    if (data.operation === 'multiplication') {
        expect(data.operands[0].role).toBe('group-count');
        if (data.numberKind === 'integer') {
            expect(Math.min(...quantities.map(value => value.numerator))).toBeLessThan(10);
        } else {
            const [groups, measured] = quantities;
            expect(groups.denominator).toBe(1);
            expect(groups.numerator).toBeLessThan(10);
            expect(groups.numerator * measured.denominator).toBeGreaterThan(measured.numerator);
        }
    }
    const [left, right] = quantities;
    const answer = data.operation === 'addition' || data.operation === 'subtraction'
        ? {numerator: left.numerator * right.denominator
            + (data.operation === 'addition' ? 1 : -1) * right.numerator * left.denominator,
        denominator: left.denominator * right.denominator}
        : data.operation === 'multiplication'
            ? {numerator: left.numerator * right.numerator, denominator: left.denominator * right.denominator}
            : {numerator: left.numerator * right.denominator, denominator: left.denominator * right.numerator};
    expectSameQuantity(data.answer, answer);

    const presentation = buildMeasurementWordProblemPresentation(data);
    expect(presentation).not.toBeNull();
    expect(presentation!.story).toMatch(/[0-9]/);
    for (let index = 0; index < quantities.length; index++) {
        expectSameQuantity(exactDisplay(presentation!.operands[index].text), quantities[index]);
    }
    expectSameQuantity(exactDisplay(presentation!.answer.display), data.answer);
    expect(presentation!.answer.display).toMatch(data.numberKind === 'fraction'
        ? /^\d+\/\d+$/ : data.numberKind === 'decimal' ? /^\d+\.\d+$/ : /^\d+$/);
    if (mode === 'question') {
        expect(presentation!.questionEquation).toContain('?');
    } else {
        expect(presentation!.solutionEquation).not.toContain('?');
        expect(presentation!.solutionEquation).toContain(presentation!.answer.equationTerm);
    }
};

function numberKind(config: Record<string, unknown>) {
    const value = config.numberKind;
    if (typeof value === 'string') return value;
    if (value && typeof value === 'object' && 'kind' in value && value.kind === 'fraction') return 'fraction';
    throw new Error('Expected an integer, decimal, or resolved fraction profile.');
}

/** Final annotations retain written quantities and remove their redundant ancestors. */
const expectFinalDeclaration = (
    draw: ReturnType<typeof generatePlannedDraw>, selectedLabels: readonly string[], config: Record<string, unknown>
) => {
    const fraction = numberKind(config) === 'fraction';
    const removed = [
        ...(fraction ? [Scope.FractionNumbers, Scope.ProperFractions] : []),
        ...(config.measurementKind === 'liquid-volume' ? [Scope.VolumeMeasurement] : [])
    ].sort();
    if (fraction) {
        expect(selectedLabels).toEqual(expect.arrayContaining([Scope.FractionNumbers, Scope.ProperFractions]));
        expect(draw.stub!.labels).toEqual(expect.arrayContaining([Scope.FractionNumbers, Scope.ProperFractions]));
        const data = draw.stub!.data as MeasurementWordProblem;
        const operands = data.operands.flatMap(operand => operand.role === 'measured' ? [operand.value] : []);
        const written = [...operands, data.answer];
        for (const [denominator, label] of [[2, Scope.HalfFractions], [4, Scope.QuarterFractions], [8, Scope.EighthFractions]] as const) {
            expect(draw.labels.includes(label)).toBe(written.some(value => value.denominator === denominator));
        }
        expect(draw.labels.includes(Scope.UnitFractions)).toBe(written.some(value => value.numerator === 1));
        expect(draw.labels.includes(Scope.NonUnitFractions)).toBe(written.some(value => value.numerator > 1));
        expect(draw.labels.includes(Scope.IntegerNumbers)).toBe(data.operands.some(operand => operand.role === 'group-count'));
        expect(draw.labels.includes(Scope.UnlikeDenominators)).toBe(operands.length === 2 && operands[0]!.denominator !== operands[1]!.denominator);
        expect(draw.labels.includes(Scope.CommonNumerator)).toBe(operands.length === 2 && operands[0]!.numerator === operands[1]!.numerator);
    }
    if (config.measurementKind === 'liquid-volume') {
        expect(selectedLabels).toEqual(expect.arrayContaining([Scope.VolumeMeasurement, Scope.LiquidVolumes]));
        expect(draw.stub!.labels).toEqual(expect.arrayContaining([Scope.VolumeMeasurement, Scope.LiquidVolumes]));
    }
    expect(selectedLabels.filter(label => !draw.labels.includes(label)).sort()).toEqual(removed);
    expect(draw.labels).toEqual(selectedLabels.filter(label => !removed.includes(label as Scope)));
};

/** Compare the same native resolver/generator draw before final annotation assembly. */
const drawWithRawResolution = (input: Parameters<typeof generatePlannedDraw>[0]) => {
    const receipt = input.replay!.selection;
    const rawBindings = bindingsForSelection(input.plan, receipt);
    randomSource.setSeed(input.seed);
    const raw = resolveSchemaChoices(input.generator.schema, input.plan.targetLabels, rawBindings.generator);
    const expected = input.generator.generate(raw.config);
    const continuation = randomSource.getRandomState();
    const draw = generatePlannedDraw(input);
    expect(draw.stub?.data).toEqual(expected?.data);
    expect(randomSource.getRandomState()).toBe(continuation);
    expect(draw.stub?.labels).toEqual(raw.resolvedLabels);
    expect(draw.replay.selection).toEqual(receipt);
    return draw;
};

const partialTarget = (labels: readonly string[]) => ({
    ...targets[0],
    id: 'measurement-word-declaration-probe',
    labels: [Scope.MeterScale, Scope.SingleStep, Scope.TwoOperands, Ability.TextualReception, ...labels]
});

const admittedConfigurations = (labels: readonly string[], producer = generator) => {
    const target = partialTarget(labels);
    const matched = matchTarget(target, producer, view);
    expect(matched.matched).toBe(true);
    if (!matched.matched) throw new Error(`Partial target stopped matching: ${matched.reason}`);
    const selections = enumerateDependencyAuditSelections(matched.plan);
    expect(selections.status).toBe('complete');
    const configurations = selections.selections.map(selection => {
        const receipt = createGenerationSelectionReceipt(matched.plan, selection.choices);
        const bindings = bindingsForSelection(matched.plan, receipt);
        const resolved = resolveSchemaChoices(producer.schema!, target.labels, bindings.generator);
        return {selection, receipt, config: resolved.config};
    });
    return {target, plan: matched.plan, configurations};
};

const operationValue = (config: Record<string, unknown>) => {
    const profile = config.operandDigits as {role: string; digits: number; largest: number} | false | undefined;
    return {operation: config.operation,
        largestOperandDigits: profile && profile.role === 'integer' ? profile.largest : undefined};
};

const expectOperationRoles = (labels: readonly string[], config: Record<string, unknown>) => {
    const {operation, largestOperandDigits} = operationValue(config);
    expect(labels.includes(Scope.SingleDigitDivisor)).toBe(operation === Area.Division);
    const integer = numberKind(config) === 'integer';
    const division = operation === Area.Division;
    expect(labels.includes(Scope.IntegerDivisor)).toBe(division);
    expect(labels.includes(Scope.IntegerDividend)).toBe(division && integer);
    expect(labels.includes(Scope.FractionDividend)).toBe(division && numberKind(config) === 'fraction');
    expect(labels.includes(Scope.DecimalDividend)).toBe(division && numberKind(config) === 'decimal');
    expect(labels.includes(Scope.SingleDigitDividend)).toBe(division && largestOperandDigits === 1);
    expect(labels.includes(Scope.TwoDigitDividend)).toBe(division && largestOperandDigits === 2);
    expect(labels.includes(Scope.SingleDigitSmallestOperand) || labels.includes(Scope.TwoDigitSmallestOperand)).toBe(integer);
    expect(labels.includes(Scope.SingleDigitLargestOperand))
        .toBe(operation === Area.Multiplication && config.numberKind !== 'integer' || largestOperandDigits === 1);
    expect(labels.includes(Scope.TwoDigitLargestOperand)).toBe(largestOperandDigits === 2);
};

const expectIntegerWidths = (labels: readonly string[], data: MeasurementWordProblem) => {
    if (data.numberKind !== 'integer') return;
    const operands = data.operands.map(operand => operand.role === 'group-count' ? operand.count : operand.value.numerator);
    const largest = Math.max(...operands);
    const smallest = Math.min(...operands);
    expect(labels.includes(Scope.SingleDigitSmallestOperand)).toBe(smallest < 10);
    expect(labels.includes(Scope.TwoDigitSmallestOperand)).toBe(smallest >= 10);
    expect(labels.includes(Scope.SingleDigitLargestOperand)).toBe(largest < 10);
    expect(labels.includes(Scope.TwoDigitLargestOperand)).toBe(largest >= 10);
};

const expectedSelectionCount = (labels: readonly string[]): number => {
    if (labels.includes(Scope.FractionNumbers)) {
        // Four original additive pairs form two addition bundles and one subtraction bundle.
        // The three multiplication and four division rows each have distinct number claims.
        if (labels.includes(Area.Addition)) return 2;
        if (labels.includes(Area.Subtraction)) return 1;
        return labels.includes(Area.Multiplication) ? 3 : 4;
    }
    if (labels.includes(Scope.DecimalNumbers)) return labels.includes(Area.Addition) ? 2 : 1;
    const uppers = [Scope.NumbersSmaller5, Scope.NumbersSmaller10, Scope.NumbersSmaller20, Scope.NumbersSmaller100];
    const upperIndex = uppers.findIndex(label => labels.includes(label));
    expect(upperIndex).toBeGreaterThanOrEqual(0);
    // Independent finite-domain counts, including each feasible strongest-lower/width combination.
    const counts = labels.includes(Area.Addition) ? [1, 2, 5, 4]
        : labels.includes(Area.Subtraction) ? [1, 3, 5, 2]
            : labels.includes(Area.Multiplication) ? [1, 1, 2, 4] : [1, 2, 1, 2];
    return counts[upperIndex]!;
};

const expectCanonicalRange = (
    labels: readonly string[], config: Record<string, unknown>, data: MeasurementWordProblem
) => {
    expect(labels).not.toContain(Scope.NumbersLargerZero);
    const range = config.range as CanonicalNumericRange;
    expect(range).toBeTruthy();
    expect(resolveCanonicalRangeFromLabels([...labels])).toEqual(range);
    const values = [...data.operands.map(operand => operand.role === 'measured'
        ? operand.value.numerator / operand.value.denominator : operand.count),
    data.answer.numerator / data.answer.denominator];
    expect(hasCanonicalRangeWitness(values, range)).toBe(true);
};

describe('measurement word-problem declarations on existing Grade 4 targets', () => {
    it('assigns positive quantities to the generator and decimal digit notation to the view', () => {
        expect(targets).toHaveLength(120);
        expect(targets.filter(target => target.labels.includes(Scope.IntegerNumbers))).toHaveLength(80);
        expect(targets.filter(target => !target.labels.includes(Scope.IntegerNumbers))).toHaveLength(40);
        expect(generator.generalLabels).toEqual(expect.arrayContaining(quantityLabels));
        expect(view.generalLabels).toEqual(expect.arrayContaining(notationLabels));
        for (const label of notationLabels) expect(generator.generalLabels).not.toContain(label);
        for (const label of quantityLabels) expect(view.generalLabels).not.toContain(label);
        expect(Object.keys(generator.schema!).sort()).toEqual(['measurementKind', 'numberKind', 'operandDigits', 'operation', 'range']);
        expect(view.schema).toEqual({});
    });

    it('checks 260 source selections without unresolved dependency assessments', () => {
        const evaluator = createLabelDependencyEvaluator();
        const missingCounts = new Map<string, number>();
        let selectionCount = 0;
        for (const target of targets) {
            const matched = matchTarget(target, generator, view);
            if (!matched.matched) throw new Error(`Existing target stopped matching: ${target.id}: ${matched.reason}`);
            const selections = enumerateDependencyAuditSelections(matched.plan);
            expect(selections.status).toBe('complete');
            expect(selections.selections).toHaveLength(expectedSelectionCount(target.labels));
            selectionCount += selections.selections.length;
            for (const selection of selections.selections) {
                const evaluation = evaluator.evaluate(selection.labels);
                expect(evaluation.context.status).toBe('eligible');
                expect(evaluation.errors).toEqual([]);
                expect(evaluation.conflicts).toEqual([]);
                const missing = evaluation.assessments.filter(item => item.status === 'missing');
                expect(missing).toEqual([]);
                for (const assessment of missing) {
                    missingCounts.set(assessment.facet, (missingCounts.get(assessment.facet) ?? 0) + 1);
                }
            }
        }
        expect(selectionCount).toBe(260);
        expect(Object.fromEntries(missingCounts)).toEqual({});
    });

    it.each([
        {name: 'number kind and operation omitted', labels: [], count: 37},
        {name: 'multiplication with number kind omitted', labels: [Area.Multiplication], count: 8},
        {name: 'integer kind with operation omitted', labels: [Scope.IntegerNumbers], count: 37},
        {name: 'fraction kind with operation omitted', labels: [Scope.FractionNumbers], count: 10},
        {name: 'decimal kind with operation omitted', labels: [Scope.DecimalNumbers], count: 5}
    ])('preserves the complete semantic configuration set for $name', ({labels, count}) => {
        const precedingKinds = [[Scope.IntegerNumbers], [Scope.FractionNumbers, Scope.ProperFractions], [Scope.DecimalNumbers]];
        const precedingSchema = {measurementKind: generator.schema!.measurementKind,
            numberKind: [precedingKinds.flat(), resolveMeasurementNumberKind, precedingKinds] as const, operation: [arithmeticOperations, resolveDeclaredOperation] as const};
        const precedingGenerator = {...generator, schema: precedingSchema,
            labels: [...generator.generalLabels, ...extractSchemaLabels(precedingSchema)], compatibility: [],
            spec: {...generator.spec, compatibility: []}};
        const preceding = admittedConfigurations(labels, precedingGenerator);
        const current = admittedConfigurations(labels);
        const keys = (entries: typeof current.configurations) => [...new Set(entries.map(entry =>
            JSON.stringify({measurementKind: entry.config.measurementKind, numberKind: numberKind(entry.config),
                operation: entry.config.operation})))].sort();
        expect(current.configurations).toHaveLength(count);
        expect(new Set(current.configurations.map(entry => JSON.stringify(entry.config))).size).toBe(count);
        expect(keys(current.configurations)).toEqual(keys(preceding.configurations));
        expect(current.target.labels).toEqual(partialTarget(labels).labels);

        for (const [instanceIdx, entry] of current.configurations.entries()) {
            expectOperationRoles(entry.selection.labels, entry.config);
            for (const mode of ['question', 'solution'] as const) {
                const sampleKey = computeSampleKey({...current.plan.identity, split: 'train', mode, instanceIdx});
                const seed = computeSampleSeed(sampleKey, 1);
                const draw = drawWithRawResolution({generator: new MeasurementWordProblemsGenerator(), viewSchema: view.schema,
                    plan: current.plan, sampleKey, attempt: 1, seed,
                    replay: {version: 1, sampleKey, attempt: 1, seed, selection: entry.receipt}});
                expect(draw.stub).not.toBeNull();
                expectFinalDeclaration(draw, entry.selection.labels, entry.config);
                const data = draw.stub!.data as unknown as MeasurementWordProblem;
                expect(data.numberKind).toBe(numberKind(entry.config));
                expectIntegerWidths(draw.labels, data);
                expectCanonicalRange(draw.labels, entry.config, data);
                expectPositiveQuantityPresentation(data, mode);
            }
        }
    });

    it.each([
        {name: 'integer multiplication', labels: [Area.Multiplication, Scope.IntegerNumbers, Scope.SingleDigitSmallestOperand], kinds: ['integer']},
        {name: 'fraction multiplication', labels: [Area.Multiplication, Scope.FractionNumbers, Scope.SingleDigitLargestOperand], kinds: ['fraction']},
        {name: 'decimal multiplication', labels: [Area.Multiplication, Scope.DecimalNumbers, Scope.SingleDigitLargestOperand], kinds: ['decimal']},
        {name: 'smallest width with omitted kind', labels: [Area.Multiplication, Scope.SingleDigitSmallestOperand], kinds: ['integer']},
        {name: 'smallest width with omitted kind and operation', labels: [Scope.SingleDigitSmallestOperand], kinds: ['integer']}
    ])('admits the supported explicit role for $name', ({labels, kinds}) => {
        const current = admittedConfigurations(labels);
        expect([...new Set(current.configurations.map(entry => numberKind(entry.config)))].sort()).toEqual(kinds);
        for (const entry of current.configurations) {
            if (labels.includes(Area.Multiplication)) expect(entry.config.operation).toBe(Area.Multiplication);
            else expect([Area.Addition, Area.Subtraction, Area.Division, Area.Multiplication]).toContain(entry.config.operation);
            expect(entry.selection.labels).toEqual(expect.arrayContaining(labels));
            expectOperationRoles(entry.selection.labels, entry.config);
        }
    });

    it.each([
        {name: 'integer addition', labels: [Area.Addition, Scope.IntegerNumbers], operations: [Area.Addition], widths: [1, 2]},
        {name: 'explicit one-digit addition', labels: [Area.Addition, Scope.SingleDigitLargestOperand], operations: [Area.Addition], widths: [1]},
        {name: 'explicit two-digit addition', labels: [Area.Addition, Scope.TwoDigitLargestOperand], operations: [Area.Addition], widths: [2]},
        {name: 'integer subtraction', labels: [Area.Subtraction, Scope.IntegerNumbers], operations: [Area.Subtraction], widths: [1, 2]},
        {name: 'explicit one-digit subtraction', labels: [Area.Subtraction, Scope.SingleDigitLargestOperand], operations: [Area.Subtraction], widths: [1]},
        {name: 'explicit two-digit subtraction', labels: [Area.Subtraction, Scope.TwoDigitLargestOperand], operations: [Area.Subtraction], widths: [2]},
        {name: 'integer one-digit width with operation omitted', labels: [Scope.IntegerNumbers, Scope.SingleDigitLargestOperand], operations: [Area.Addition, Area.Division, Area.Multiplication, Area.Subtraction], widths: [1, 1, 1, 1]},
        {name: 'two-digit width with kind and operation omitted', labels: [Scope.TwoDigitLargestOperand], operations: [Area.Addition, Area.Division, Area.Multiplication, Area.Subtraction], widths: [2, 2, 2, 2]}
    ])('admits exactly the supported integer additive profiles for $name', ({labels, operations, widths}) => {
        const current = admittedConfigurations(labels);
        const semanticProfiles = [...new Map(current.configurations.map(entry => {
            const profile = operationValue(entry.config);
            return [JSON.stringify(profile), profile] as const;
        })).values()];
        expect(semanticProfiles.map(profile => profile.largestOperandDigits).sort()).toEqual(widths);
        expect([...new Set(current.configurations.map(entry => entry.config.operation))].sort()).toEqual(operations);
        for (const entry of current.configurations) {
            expect(entry.config.numberKind).toBe('integer');
            expect(entry.selection.labels).toEqual(expect.arrayContaining(labels));
            expectOperationRoles(entry.selection.labels, entry.config);
        }
    });

    it('keeps a partial largest-width request integer unless the number kind is explicitly requested', () => {
        const current = admittedConfigurations([Scope.SingleDigitLargestOperand]);
        const semanticProfiles = [...new Set(current.configurations.map(entry =>
            JSON.stringify([operationValue(entry.config).operation, entry.config.numberKind])))].sort();
        expect(semanticProfiles).toEqual([[Area.Addition, 'integer'], [Area.Subtraction, 'integer'],
            [Area.Division, 'integer'], [Area.Multiplication, 'integer']]
            .map(profile => JSON.stringify(profile)).sort());
        for (const entry of current.configurations) expectOperationRoles(entry.selection.labels, entry.config);
    });

    it.each([
        {name: 'fraction multiplication with smallest width', labels: [Area.Multiplication, Scope.FractionNumbers, Scope.SingleDigitSmallestOperand]},
        {name: 'decimal multiplication with smallest width', labels: [Area.Multiplication, Scope.DecimalNumbers, Scope.SingleDigitSmallestOperand]},
        {name: 'multiplication with two-digit smallest', labels: [Area.Multiplication, Scope.TwoDigitSmallestOperand]},
        {name: 'division with two-digit divisor', labels: [Area.Division, Scope.TwoDigitDivisor]},
        {name: 'fraction with integer dividend', labels: [Area.Division, Scope.FractionNumbers, Scope.IntegerDividend]},
        {name: 'addition with divisor width', labels: [Area.Addition, Scope.SingleDigitDivisor]},
        {name: 'subtraction with divisor width', labels: [Area.Subtraction, Scope.SingleDigitDivisor]},
        {name: 'multiplication with divisor width', labels: [Area.Multiplication, Scope.SingleDigitDivisor]},
        {name: 'fraction addition with one-digit width', labels: [Area.Addition, Scope.FractionNumbers, Scope.SingleDigitLargestOperand]},
        {name: 'decimal addition with two-digit width', labels: [Area.Addition, Scope.DecimalNumbers, Scope.TwoDigitLargestOperand]},
        {name: 'addition with competing widths', labels: [Area.Addition, Scope.SingleDigitLargestOperand, Scope.TwoDigitLargestOperand]},
        {name: 'fraction subtraction with one-digit width', labels: [Area.Subtraction, Scope.FractionNumbers, Scope.SingleDigitLargestOperand]},
        {name: 'decimal subtraction with two-digit width', labels: [Area.Subtraction, Scope.DecimalNumbers, Scope.TwoDigitLargestOperand]},
        {name: 'subtraction with competing widths', labels: [Area.Subtraction, Scope.SingleDigitLargestOperand, Scope.TwoDigitLargestOperand]},
        {name: 'one-digit addition above twenty', labels: [Area.Addition, Scope.IntegerNumbers, Scope.SingleDigitLargestOperand, Scope.NumbersSmaller100]},
        {name: 'two-digit addition within ten', labels: [Area.Addition, Scope.IntegerNumbers, Scope.TwoDigitLargestOperand, Scope.NumbersSmaller10]},
        {name: 'decimal addition with unsupported upper20', labels: [Area.Addition, Scope.DecimalNumbers, Scope.NumbersSmaller20]},
        {name: 'fraction addition with unsupported upper10', labels: [Area.Addition, Scope.FractionNumbers, Scope.NumbersSmaller10]},
        {name: 'decimal addition with unsupported positive floor', labels: [Area.Addition, Scope.DecimalNumbers, Scope.NumbersSmaller10, Scope.NumbersLarger5]},
        {name: 'impossible lower-bound division', labels: [Area.Division, Scope.IntegerNumbers, Scope.NumbersSmaller100, Scope.NumbersLarger10]}
    ])('rejects unsupported explicit claims for $name without rewriting the target', ({labels}) => {
        const target = partialTarget(labels);
        const originalLabels = [...target.labels];
        expect(matchTarget(target, generator, view).matched).toBe(false);
        expect(target.labels).toEqual(originalLabels);
    });

    it.each(targets)('emits truthful declarations for $id without changing its claims', target => {
        const originalLabels = [...target.labels];
        const matched = matchTarget(target, generator, view);
        expect(matched.matched).toBe(true);
        if (!matched.matched) throw new Error(`Existing target stopped matching: ${target.id}: ${matched.reason}`);
        expect(matched.plan.targetLabels).toEqual([...originalLabels].sort());
        const selections = enumerateDependencyAuditSelections(matched.plan);
        expect(selections.status).toBe('complete');
        expect(selections.selections).toHaveLength(expectedSelectionCount(target.labels));
        const producer = new MeasurementWordProblemsGenerator();
        for (const selection of selections.selections) {
            const receipt = createGenerationSelectionReceipt(matched.plan, selection.choices);
            const config = resolveSchemaChoices(generator.schema!, target.labels,
                bindingsForSelection(matched.plan, receipt).generator).config;
            const checkDraw = (mode: 'question' | 'solution', instanceIdx: number) => {
                const sampleKey = computeSampleKey({...matched.plan.identity, split: 'train', mode, instanceIdx});
                const seed = computeSampleSeed(sampleKey, 1);
                const draw = drawWithRawResolution({generator: producer, viewSchema: view.schema, plan: matched.plan,
                    sampleKey, attempt: 1, seed,
                    replay: {version: 1, sampleKey, attempt: 1, seed, selection: receipt}});
                expect(draw.stub).not.toBeNull();
                expectFinalDeclaration(draw, selection.labels, config);
                expect(draw.labels).toEqual(expect.arrayContaining([...quantityLabels, ...notationLabels]));
                expect(draw.labels).not.toContain(Scope.NumbersWithZero);
                expect(draw.labels).not.toContain(Scope.ProperFractions);
                expect(draw.labels.includes(Scope.UnitFractions) || draw.labels.includes(Scope.NonUnitFractions))
                    .toBe(target.labels.includes(Scope.FractionNumbers));
                expectOperationRoles(draw.labels, config);
                const coverage = assessLabelDependencyCoverage({generatorId, viewId, kind: 'sample', labels: draw.labels});
                expect(coverage.status).toBe('checked');
                expect(coverage.failures).toEqual([]);
                const data = draw.stub!.data as unknown as MeasurementWordProblem;
                expectIntegerWidths(draw.labels, data);
                expectCanonicalRange(draw.labels, config, data);
                expectPositiveQuantityPresentation(data, mode);
            };
            for (const mode of ['question', 'solution'] as const) {
                for (let instanceIdx = 0; instanceIdx < 4; instanceIdx++) checkDraw(mode, instanceIdx);
                // Exercise the first and last supported sampler choices, including positive subtraction/division minima.
                for (const boundary of [0, 1 - Number.EPSILON]) {
                    const random = vi.spyOn(randomSource, 'random').mockReturnValue(boundary);
                    try {
                        checkDraw(mode, 4);
                    } finally {
                        random.mockRestore();
                    }
                }
            }
        }
        expect(target.labels).toEqual(originalLabels);
    });
});
