import {finalizeAnnotationLabels} from './final-annotations.ts';
import {describe, expect, it, vi} from 'vitest';
import {Ability, Area, Scope} from 'edugraph-ts/generated';
import {labelDependencyCoverage} from '../validation/label-dependency-coverage.ts';
import {createLabelDependencyEvaluator} from './label-dependencies.ts';
import {ResolvedLabelContractError} from './label-contracts.ts';
import {assessLabelDependencyCoverage, assertLabelDependencyCoverage, LABEL_DEPENDENCY_COVERAGE_HASH,
    LabelDependencyCoverageError, summarizeLabelDependencyCoverage,
    type LabelDependencyCoverageInput} from './label-dependency-coverage.ts';

const evaluator = createLabelDependencyEvaluator();
const labels: string[] = [Area.Addition, Scope.IntegerNumbers, Scope.ArabicNumerals, Scope.BaseTenBlocks, Scope.Base10,
    Scope.NumbersWithoutNegatives, Scope.NumbersWithoutZero, Scope.NumbersSmaller20, Scope.TwoOperands,
    Scope.SingleDigitSmallestOperand, Scope.SingleDigitLargestOperand];
const input = (extra: Partial<LabelDependencyCoverageInput> = {}): LabelDependencyCoverageInput => ({
    generatorId: 'unreviewed-producer', viewId: 'unreviewed-projection', ...extra, labels: finalizeAnnotationLabels(extra.labels ?? labels)
});
const assess = (extra: Partial<LabelDependencyCoverageInput> = {}) => assessLabelDependencyCoverage(input(extra));

describe('universal annotation dependency enforcement', () => {
    it('checks eligible annotations without registering a generator, view, payload, or adapter', () => {
        const result = assess();
        expect(result.status).toBe('checked');
        expect(result.completenessEnforced).toBe(true);
        expect(result.checkedFacets).toHaveLength(9);
        expect(result.reportOnlyFacets).toEqual([]);
        expect(result.failures).toEqual([]);
        expect(result.coverageHash).toBe(LABEL_DEPENDENCY_COVERAGE_HASH);
        expect(result.coverageHash).toMatch(/^[a-f\d]{64}$/);
        expect(labelDependencyCoverage.scope).toBe('required-coverage-and-supplied-lenses');
    });

    it('does not enforce pure Formal completeness until an arithmetic/intuitive Area is present', () => {
        const annotations = Object.freeze([Area.Equation, Scope.IntegerNumbers]);
        const outside = assertLabelDependencyCoverage(input({labels: annotations}));
        expect(outside.status).toBe('outside_policy_scope');
        expect(outside.checkedFacets).toEqual([]);
        expect(outside.failures).toEqual([]);
        const active = assess({labels: annotations, resolvedAreas: [Area.Addition]});
        expect(active.status).toBe('checked');
        expect(active.failures.map(item => item.facet)).toEqual(['range', 'sign', 'zero', 'operandCount', 'numberRepresentation']);
        expect(active.reportOnlyFacets).toEqual([]);
        expect(annotations).toEqual([Area.Equation, Scope.IntegerNumbers]);
    });

    it.each([
        [Scope.IntegerNumbers, 'numberKind'], [Scope.Base10, 'base'],
        [Scope.NumbersWithoutNegatives, 'sign'], [Scope.NumbersWithoutZero, 'zero'],
        [Scope.TwoOperands, 'operandCount']
    ])('fails an omitted %s group using only the remaining annotations', (label, facet) => {
        expect(assess({labels: labels.filter(value => value !== label)}).failures).toEqual([
            expect.objectContaining({code: 'missing', facet})
        ]);
    });

    it.each([
        ['object quantities', [Scope.PhysicalNumbers]],
        ['Roman numerals', [Scope.RomanNumerals]]
    ])('does not invent notation completeness for %s', (_name, representation) => {
        const annotations = [Area.NumericOrder, Scope.IntegerNumbers, Scope.NumbersWithoutNegatives,
            Scope.NumbersWithoutZero, Scope.NumbersSmaller20, ...representation];
        const original = [...annotations];
        const result = assertLabelDependencyCoverage(input({labels: annotations}));
        expect(result.failures).toEqual([]);
        expect(result.checkedFacets).toEqual(['LD-NUM-01/numberKind', 'LD-NUM-01/range', 'LD-NUM-01/sign', 'LD-NUM-01/zero', 'LD-REPRESENTATION-01/numberRepresentation']);
        expect(result.reportOnlyFacets).toEqual([]);
        expect(annotations).toEqual(original);
    });

    it.each([Scope.ArabicNumerals, Scope.RodNumerals, Scope.BaseTenBlocks, Scope.ScientificExponentNotation])(
        'enforces positional base evidence from %s without requiring numeral labels', representation => {
            const annotations = [Area.NumericOrder, Scope.IntegerNumbers, Scope.NumbersWithoutNegatives,
                Scope.NumbersWithoutZero, Scope.NumbersSmaller20, representation];
            const original = [...annotations];
            const result = assess({labels: annotations});
            expect(result.failures).toEqual([
                expect.objectContaining({code: 'missing', ruleId: 'LD-POSITIONAL-01', facet: 'base'})
            ]);
            expect(() => assertLabelDependencyCoverage(input({labels: annotations})))
                .toThrow(LabelDependencyCoverageError);
            expect(assess({kind: 'selection', labels: annotations}).failures).toEqual([]);
            expect(assess({labels: [...annotations, Scope.Base10]}).failures).toEqual([]);
            expect(assess({labels: [...annotations, Area.EquationSolving]}).status).toBe('outside_policy_scope');
            expect(annotations).toEqual(original);
        });

    it('requires a digit descriptor but does not invent a particular numeric profile', () => {
        const oneDigitLabel = assess({labels: labels.filter(label => label !== Scope.SingleDigitLargestOperand)});
        expect(oneDigitLabel.failures.map(item => item.facet)).toEqual(['largestOperandDigits']);
        const noDigitLabels = assess({labels: labels.filter(label => label !== Scope.SingleDigitLargestOperand
            && label !== Scope.SingleDigitSmallestOperand)});
        expect(noDigitLabels.failures.map(item => item.facet)).toEqual(['largestOperandDigits', 'smallestOperandDigits']);
    });

    it.each([
        ['fraction', [Scope.FractionNumbers, Scope.ProperFractions]],
        ['decimal', [Scope.DecimalNumbers]],
        ['mixed integer/decimal/fraction', [Scope.IntegerNumbers, Scope.DecimalNumbers, Scope.FractionNumbers, Scope.ProperFractions]],
        ['mixed integer/decimal/irrational', [Scope.IntegerNumbers, Scope.DecimalNumbers, Scope.IrrationalNumbers]]
    ])('does not enforce operand digits on finalized %s annotations', (_name, kinds) => {
        const annotations = [...labels.filter(label => label !== Scope.IntegerNumbers
            && label !== Scope.SingleDigitSmallestOperand && label !== Scope.SingleDigitLargestOperand), ...kinds];
        const original = [...annotations];
        const result = assess({labels: annotations});
        expect(result.status).toBe('checked');
        expect(result.completenessEnforced).toBe(true);
        expect(result.failures).toEqual([]);
        expect(result.checkedFacets).toContain('LD-OPERANDS-01/operandCount');
        expect(result.checkedFacets.some(facet => facet.startsWith('LD-EXTREMA-01/'))).toBe(false);
        expect(result.reportOnlyFacets).toEqual([]);
        expect(annotations).toEqual(original);
    });

    it.each([Scope.DecimalNumbers, Scope.TenthDecimals, Scope.HundredthDecimals, Scope.ThousandthDecimals])(
        'enforces integer widths alongside finalized decimal representation %s', representation => {
            const annotations = [...labels.filter(label => label !== Scope.SingleDigitSmallestOperand
                && label !== Scope.SingleDigitLargestOperand), representation];
            const original = [...annotations];
            const result = assess({labels: annotations});
            expect(result.failures).toEqual([
                expect.objectContaining({ruleId: 'LD-EXTREMA-01', code: 'missing', facet: 'largestOperandDigits'}),
                expect.objectContaining({ruleId: 'LD-EXTREMA-01', code: 'missing', facet: 'smallestOperandDigits'})
            ]);
            expect(() => assertLabelDependencyCoverage(input({labels: annotations})))
                .toThrow(LabelDependencyCoverageError);
            expect(assess({labels: [...annotations, Scope.TwoDigitSmallestOperand, Scope.TwoDigitLargestOperand]}).failures).toEqual([]);
            expect(result.reportOnlyFacets).toEqual([]);
            expect(annotations).toEqual(original);
        });

    it('rejects an organizational operand role group through the shared ontology contract', () => {
        const annotations = labels.filter(label => label !== Scope.SingleDigitSmallestOperand
            && label !== Scope.SingleDigitLargestOperand).concat(Scope.LargestOperandDigitCount);
        const result = assess({labels: annotations});
        expect(result.status).toBe('invalid_context');
        expect(result.failures).toEqual([
            {code: 'contract', message: `Ineligible descriptor '${Scope.LargestOperandDigitCount}'.`},
            {code: 'context', message: 'The complete resolved Area context is invalid.'}
        ]);
    });

    it('enforces new producer/view combinations identically to existing reviewed projections', () => {
        const omitted = {labels: labels.filter(label => label !== Scope.Base10)};
        expect(assess(omitted).failures).toEqual(assess({...omitted,
            generatorId: 'arithmetic-ops-pairs', viewId: 'operations-boxes'}).failures);
    });

    it.each([
        [Scope.NumbersWithZero, 'zero'], [Scope.NumbersWithNegatives, 'sign']
    ])('rejects contradictory %s annotations for an unreviewed producer', (opposite, facet) => {
        expect(assess({labels: [...labels, opposite]}).failures).toEqual([
            expect.objectContaining({code: 'contradiction', facet})
        ]);
    });

    it('checks frame conflicts without any numeric trigger', () => {
        expect(assess({labels: [Area.SpatialPosition, Scope.SingleFrameOfReference, Scope.MultipleFramesOfReference]}).failures)
            .toEqual([expect.objectContaining({code: 'contradiction', facet: 'referenceFrames'})]);
    });

    it('permits mixed operand counts and fraction classifications describing different expressions', () => {
        expect(assess({labels: [...labels, Scope.ThreeOperands, Scope.FourOperands,
            Scope.ProperFractions, Scope.ImproperFractions, Scope.UnitFractions, Scope.NonUnitFractions]}).failures).toEqual([]);
    });

    it('enforces exhaustive fraction/decimal dependencies without unsupported refinements', () => {
        expect(assess({labels: [...labels, Scope.FractionNumbers]}).failures)
            .toEqual([expect.objectContaining({code: 'missing', facet: 'fractionMagnitude'})]);
        expect(assess({labels: [...labels, Scope.ProperFractions]}).failures).toEqual([]);
        expect(assess({labels: [...labels, Scope.DecimalNumbers]}).failures).toEqual([]);
        expect(assess({labels: [...labels.filter(label => label !== Scope.Base10), Scope.DecimalNumbers]}).failures)
            .toEqual(expect.arrayContaining([expect.objectContaining({code: 'missing', facet: 'base'})]));
    });

    it.each(['sample', 'selection'] as const)('permits optional algebra lenses in %s annotations', kind => {
        const annotations = [Area.AlgebraicExpression, Scope.RationalNumbers, Scope.NumbersSmaller100,
            Scope.NumbersLarger10, Scope.NumbersWithoutNegatives, Scope.NumbersWithoutZero];
        const result = assertLabelDependencyCoverage(input({kind, labels: annotations}));
        expect(result.status).toBe('outside_policy_scope');
        expect(result.checkedFacets).toEqual([]);
        expect(result.activeLensIds).toEqual(['numberKind', 'range', 'sign', 'zero']);
        expect(result.failures).toEqual([]);
        expect(assertLabelDependencyCoverage(input({kind, labels: [Area.EquationSolving]})).activeLensIds).toEqual([]);
    });

    it('retains the arithmetic allowlist and uses authoritative Areas for exemptions', () => {
        const result = assess({labels: [Area.Addition, Scope.IntegerNumbers, Scope.VisualNumbers, Scope.TwoOperands], resolvedAreas: [Area.AlgebraicExpression]});
        expect(result.status).toBe('checked');
        expect(result.failures).toEqual([]);
        expect(result.checkedFacets).toEqual(['LD-NUM-01/numberKind', 'LD-OPERANDS-01/operandCount', 'LD-REPRESENTATION-01/numberRepresentation']);
        const outside = assess({labels: [...labels, Area.EquationSolving, Scope.NumbersWithZero]});
        expect(outside.status).toBe('outside_policy_scope');
        expect(outside.failures).toEqual([expect.objectContaining({ruleId: 'LD-ZERO-CONFLICT-01', facet: 'zero'})]);
    });

    it.each([Area.UnknownVariable, Area.GeneralizedVariable])('exempts only range coverage for %s', role => {
        const numeric = [role, Area.Addition, Scope.RationalNumbers, Scope.ArabicNumerals, Scope.Base10, Scope.TwoOperands];
        expect(assess({labels: numeric}).failures.map(failure => failure.facet)).toEqual(['sign', 'zero']);
        const complete = [...numeric, Scope.NumbersWithoutNegatives, Scope.NumbersWithoutZero];
        expect(assertLabelDependencyCoverage(input({labels: [...complete, Scope.NumbersSmaller10]})).failures).toEqual([]);
        expect(assess({labels: complete}).reportOnlyFacets).toEqual([]);
    });

    it('keeps missing range and decimal base coverage strict in eligible contexts', () => {
        const numeric = [Area.ArithmeticExpression, Scope.VisualNumbers, Scope.IntegerNumbers, Scope.NumbersWithoutNegatives, Scope.NumbersWithoutZero];
        expect(assess({labels: numeric}).failures.map(item => item.facet)).toEqual(['range']);
        const decimal = [Area.AlgebraicExpression, Area.Addition, Scope.DecimalNumbers, Scope.TwoOperands];
        expect(assess({labels: decimal}).failures).toEqual([expect.objectContaining({ruleId: 'LD-DECIMAL-01', facet: 'base'})]);
        expect(assertLabelDependencyCoverage(input({labels: [...decimal, Scope.Base10]})).failures).toEqual([]);
    });

    it('keeps missing optional lenses unassessed and digit roles independent outside coverage', () => {
        const result = assertLabelDependencyCoverage(input({labels: [Area.EquationSolving, Scope.SingleDigitLargestOperand]}));
        expect(result.activeLensIds).toEqual(['largestOperandDigits']);
        expect(result.checkedFacets).toEqual([]);
        expect(result.failures).toEqual([]);
    });

    it('rejects noncanonical final sets in every domain and deduplicates stored issues', () => {
        for (const area of [Area.Addition, Area.EquationSolving]) {
            const raw = [Scope.ProperFractions, area, Scope.FractionNumbers, Scope.ProperFractions];
            const initial = assessLabelDependencyCoverage({...input(), labels: raw});
            expect(initial.failures.filter(failure => failure.code === 'annotation').length).toBeGreaterThan(0);
            const repeated = assessLabelDependencyCoverage({...input(), labels: raw,
                issues: initial.failures.filter(failure => failure.code === 'annotation').map(failure => failure.message)});
            expect(repeated.failures).toEqual(initial.failures);
        }
    });

    it('keeps numeric ratio tables in range classification despite their algebraic representation Scope', () => {
        const annotations = Object.freeze([Area.RatioAntecedentInterpretation, Area.RatioConsequentInterpretation,
            Scope.TabularAlgebraicRepresentation, Scope.ArabicNumerals, Scope.Base10, Scope.RationalNumbers,
            Scope.NumbersWithoutNegatives, Scope.NumbersWithoutZero, Ability.ProcedureInversion]);
        const missingRange = assess({labels: annotations});
        expect(missingRange.status).toBe('checked');
        expect(missingRange.failures.map(item => item.facet)).toEqual(['range']);
        const ranged = assertLabelDependencyCoverage(input({labels: [...annotations, Scope.NumbersSmaller20]}));
        expect(ranged.failures).toEqual([]);
        expect(ranged.reportOnlyFacets).toEqual([]);
        expect(annotations).toContain(Scope.TabularAlgebraicRepresentation);
    });

    it('fails unknown annotations and missing or malformed Area context', () => {
        expect(assess({labels: []}).failures).toEqual(expect.arrayContaining([
            expect.objectContaining({code: 'context'}), expect.objectContaining({code: 'contract'})
        ]));
        expect(assess({labels: [...labels, 'unknown']}).failures).toEqual(expect.arrayContaining([
            expect.objectContaining({code: 'context'}), expect.objectContaining({code: 'contract'})
        ]));
    });

    it('keeps structural metadata failures strict outside the Area policy as well', () => {
        const result = assess({labels: [Area.EquationSolving], issues: ['invalid label row', 'invalid label row']});
        expect(result.failures).toEqual([{code: 'annotation', message: 'invalid label row'}]);
    });

    it('reports pre-draw completeness while enforcing finalized artifacts', () => {
        const result = assess({kind: 'selection', labels: [Area.Addition, Scope.IntegerNumbers]});
        expect(result.status).toBe('checked');
        expect(result.completenessEnforced).toBe(false);
        expect(result.checkedFacets).toEqual([]);
        expect(result.reportOnlyFacets).toHaveLength(6);
        expect(result.failures).toEqual([]);
        expect(assess({kind: 'selection', labels: [...labels, Scope.NumbersWithZero]}).failures)
            .toEqual([expect.objectContaining({code: 'contradiction'})]);
        expect(assess({kind: 'selection', labels: []}).status).toBe('invalid_context');
    });

    it('cannot suppress completeness with a stale precomputed evaluation', () => {
        const annotations = labels.filter(label => label !== Scope.Base10);
        const stale = {...input({labels: annotations}), evaluation: {...evaluator.evaluate(labels),
            assessments: []}};
        expect(assessLabelDependencyCoverage(stale).failures)
            .toEqual([expect.objectContaining({code: 'missing', facet: 'base'})]);
    });

    it('throws a dedicated annotation error that bypasses generation retries', () => {
        expect(assertLabelDependencyCoverage(input())).toEqual(assess());
        try {
            assertLabelDependencyCoverage(input({labels: labels.filter(label => label !== Scope.Base10)}), 'sample x');
            expect.unreachable();
        } catch (error) {
            expect(error).toBeInstanceOf(LabelDependencyCoverageError);
            expect(error).toBeInstanceOf(ResolvedLabelContractError);
            expect((error as Error).message).toContain('sample x: LD-POSITIONAL-01/base');
        }
        expect(() => assertLabelDependencyCoverage(input({labels: []}))).toThrow('artifact:');
    });
});

describe('domain activation from annotation evidence only', () => {
    const numeric = [Scope.NumbersSmaller100, Scope.NumbersWithoutNegatives, Scope.NumbersWithoutZero, Scope.Base10, Scope.ArabicNumerals];
    const pair = [...numeric, Scope.IntegerNumbers, Scope.TwoOperands, Scope.SingleDigitSmallestOperand, Scope.TwoDigitLargestOperand];
    const roles = [Scope.IntegerDividend, Scope.IntegerDivisor, Scope.TwoDigitDividend, Scope.SingleDigitDivisor];
    const sample = (labels: string[]) => assess({kind: 'sample', labels});
    const failures = (labels: string[]) => sample(labels).failures.map(x => x.facet).sort();
    const mask = (labels: string[]) => {
        const result = sample(labels);
        expect(result.failures).toEqual([]);
        return Object.fromEntries(result.decisions.map(item => [item.id, item.state]));
    };

    it.each([Area.Addition, Area.Subtraction, Area.Multiplication])('supervises empty roles on %s for every producer', operation => {
        const labels = [operation, ...pair];
        const result = assess({kind: 'sample', labels, generatorId: 'arithmetic-ops-pairs', viewId: 'operations-boxes'});
        expect(result).toEqual(assess({kind: 'sample', labels, generatorId: 'brand-new', viewId: 'any-view'}));
        expect(result.activeLensIds).toHaveLength(14);
        expect(mask(labels)).toMatchObject({dividendType: 'inapplicable', divisorType: 'inapplicable',
            dividendDigits: 'inapplicable', divisorDigits: 'inapplicable'});
        expect(assess({kind: 'selection', labels}).activeLensIds).toEqual(result.suppliedLensIds);
    });

    it.each([Area.Division, Area.PartitiveDivision, Area.QuotativeDivision, Area.DivisionPartialQuotients,
        Area.DivisionKnownFactDerivation, Area.DivisionStandardAlgorithm])('requires both roles for resolved %s', operation => {
        const labels = [Area.Multiplication, Area.Subtraction, ...pair];
        const check = (extra: string[]) => assess({kind: 'sample', labels: [...labels, ...extra], resolvedAreas: [operation]});
        expect(check(roles).failures).toEqual([]);
        expect(check([]).failures.map(item => item.facet)).toEqual(['dividendType', 'divisorType']);
        for (const [index, facet] of ['dividendType', 'divisorType', 'dividendDigits', 'divisorDigits'].entries()) {
            expect(check(roles.filter((_, n) => index !== n)).failures.map(item => item.facet)).toEqual([facet]);
        }
        expect(failures([operation, ...pair, ...roles, Scope.ThreeDigitDividend])).toEqual([]);
    });

    it('never substitutes division widths for the two extrema', () => {
        expect(failures([Area.Division, ...numeric, Scope.IntegerNumbers, Scope.TwoOperands, ...roles]))
            .toEqual(['largestOperandDigits', 'smallestOperandDigits']);
    });

    it('permits a justified claim without a trigger and rejects contradictions globally', () => {
        expect(mask([Area.Addition, ...pair, Scope.SingleFrameOfReference]).referenceFrames).toBe('observed');
        expect(failures([Area.Equation, Scope.SingleFrameOfReference, Scope.MultipleFramesOfReference])).toContain('referenceFrames');
        expect(mask([Area.Equation, ...pair]).dividendType).toBe('unobserved');
        expect(mask([Area.Addition, Area.Equation, ...pair]).dividendType).toBe('inapplicable');
        expect(mask([Area.Addition, Area.EquationSolving, ...pair]).dividendType).toBe('unobserved');
        expect(mask([Area.Addition, Area.EquationSolving, ...pair]).numberKind).toBe('observed');
        expect(failures([Area.Addition, ...pair.filter(label => label !== Scope.NumbersWithoutZero), Scope.NumericZero])).toContain('zero');
    });

    it('preserves unknown sides of symbolic quotients without disabling known integer checks', () => {
        const labels = [Area.Division, Area.AlgebraicExpression, Scope.IntegerNumbers, Scope.TwoOperands, Scope.ArabicNumerals, Scope.Base10];
        for (const [i, facet] of ['dividendDigits', 'divisorDigits'].entries()) {
            expect(failures([...labels, roles[i]])).toEqual([facet]);
            const decisions = mask([...labels, roles[i], roles[i + 2]]);
            expect(decisions[facet]).toBe('observed');
            expect(decisions[i ? 'dividendType' : 'divisorType']).toBe('unobserved');
            expect(decisions[i ? 'dividendDigits' : 'divisorDigits']).toBe('unobserved');
            expect(decisions.smallestOperandDigits).toBe('unobserved');
        }
    });

    it.each([Scope.FractionDividend, Scope.DecimalDividend])('exempts only absent digit counts for %s', type => {
        const labels = [Area.Division, Scope.RationalNumbers, ...numeric, type, Scope.TwoOperands, Scope.IntegerDivisor];
        expect(failures(labels)).toEqual(['divisorDigits']);
        expect(mask([...labels, Scope.SingleDigitDivisor])).toMatchObject({dividendDigits: 'unobserved', divisorDigits: 'observed'});
        expect(failures([...labels, Scope.SingleDigitDivisor, Scope.IntegerDividend])).toEqual(['dividendDigits']);
    });

    it('keeps scientific role sets active while waiving automatic type coverage', () => {
        const labels = [Area.Division, Scope.ScientificExponentNotation, Scope.Base10, Scope.RationalNumbers,
            Scope.NumbersWithoutNegatives, Scope.NumbersWithoutZero, Scope.TwoOperands];
        expect(mask(labels)).toMatchObject({range: 'unobserved', dividendType: 'inapplicable', divisorType: 'inapplicable',
            dividendDigits: 'inapplicable', divisorDigits: 'inapplicable'});
        expect(failures([...labels, Scope.IntegerDividend])).toEqual(['dividendDigits']);
        expect(mask([...labels, Scope.DecimalDividend])).toMatchObject({dividendType: 'observed', dividendDigits: 'unobserved'});
        expect(mask([...labels, Scope.NumbersSmaller10]).range).toBe('observed');
    });

    it.each([Scope.IrrationalNumbers, Scope.ComplexNumbers, Area.ExponentLaws])('ignores an omitted range on %s', indicator => {
        const inputs = [Area.Addition, Scope.TwoOperands, Scope.NumbersWithoutNegatives, Scope.NumbersWithoutZero, indicator];
        if (indicator === Area.ExponentLaws) inputs.push(Scope.RationalNumbers);
        const result = sample(inputs);
        expect(result.failures).toEqual([]);
        expect(result.decisions.find(x => x.id === 'range')).toMatchObject({
            state: 'unobserved', ruleIds: ['LD-ADVANCED-RANGE-01']});
        expect(mask([...inputs, Scope.NumbersSmaller100]).range).toBe('observed');
    });

    it('keeps qualitative and comparison exercises active with empty sets', () => {
        const compare = [Area.FractionCommonNumeratorComparison, ...numeric, Scope.ProperFractions, Scope.SingleFrameOfReference];
        expect(mask(compare).operandCount).toBe('inapplicable');
        expect(mask([Area.SpatialPosition, Scope.SingleFrameOfReference]).range).toBe('inapplicable');
    });
});

describe('strict annotation report summary', () => {
    const subject = (id: string, extra: Partial<LabelDependencyCoverageInput> = {}) => {
        const base = input(extra);
        return {...base, kind: base.kind ?? 'sample' as const, id, targetId: 'target',
            evaluation: evaluator.evaluate(base.labels, base.resolvedAreas)};
    };
    const dataset = {status: 'available', generationId: 'immutable-generation'};

    it('uses the evaluations already produced by the audit for strict enforcement', () => {
        const subjects = [subject('stored', {labels: [Area.Addition, Scope.IntegerNumbers]})];
        const evaluate = vi.spyOn(evaluator, 'evaluate');
        try {
            const result = summarizeLabelDependencyCoverage({dataset, subjects, selection_coverage: []});
            expect(result.failures.some(item => item.code === 'missing')).toBe(true);
            expect(evaluate).not.toHaveBeenCalled();
        } finally { evaluate.mockRestore(); }
    });

    it('counts every eligible sample as checked and distinguishes pre-draw selections', () => {
        const subjects = [subject('valid'), subject('invalid', {labels: []}), subject('outside', {labels: [Area.EquationSolving]}),
            subject('new-producer', {generatorId: 'new'}), subject('selection', {kind: 'selection', labels: [Area.Addition, Scope.IntegerNumbers]})];
        const result = summarizeLabelDependencyCoverage({dataset, subjects, selection_coverage: []});
        expect(result.counts).toMatchObject({checked: 3, samples_checked: 2, selections_checked: 1,
            outside_policy_scope: 1, invalid_context: 1, checked_facets: 18, report_only_facets: 6});
        expect(result.failures).toContainEqual(expect.objectContaining({subject: 'invalid', code: 'context'}));
        expect(result.coverage_hash).toBe(LABEL_DEPENDENCY_COVERAGE_HASH);
        expect(result.report_only_facets).toEqual([]);
        expect(result.report_only_completeness_kinds).toEqual(['selection']);
        expect(summarizeLabelDependencyCoverage({dataset, subjects: [...subjects].reverse(), selection_coverage: []})).toEqual(result);
    });

    it('allows supplied algebra ranges while requiring arithmetic ranges', () => {
        const algebra = [Area.AlgebraicExpression, Scope.RationalNumbers, Scope.NumbersSmaller10];
        const subjects = [subject('stored-algebra', {labels: algebra}),
            subject('future-algebra', {kind: 'selection', labels: [Area.EquationSolving, Area.Addition, Scope.NumbersSmaller10]}),
            subject('arithmetic', {labels})];
        const result = summarizeLabelDependencyCoverage({dataset, subjects, selection_coverage: []});
        expect(result.failures).toEqual([]);
        expect(result.counts).toMatchObject({checked: 1, outside_policy_scope: 2, failures: 0, report_only_facets: 0});
        expect(result.subjects.find(value => value.id === 'stored-algebra')?.activeLensIds).toEqual(['numberKind', 'range']);
        expect(result.subjects.find(value => value.id === 'arithmetic')?.reportOnlyFacets).toEqual([]);
        expect(algebra).toEqual([Area.AlgebraicExpression, Scope.RationalNumbers, Scope.NumbersSmaller10]);
    });

    it('fails unavailable snapshots and incomplete selection enumeration independently of annotations', () => {
        const coverage = {targetId: 'target', generatorId: 'unknown', viewId: 'unknown', total: '5000', checked: 0};
        const result = summarizeLabelDependencyCoverage({dataset: {status: 'unavailable', generationId: null}, subjects: [],
            selection_coverage: [{...coverage, status: 'limit_exceeded', reason: 'Enumeration exceeds bound.'},
                {...coverage, status: 'invalid_plan'}, {...coverage, status: 'complete'}]});
        expect(result.failures.map(failure => failure.code)).toEqual(['dataset', 'enumeration', 'enumeration']);
        expect(result.counts.failures).toBe(3);
    });

    it('requires an immutable generation id and at least one stored sample', () => {
        expect(summarizeLabelDependencyCoverage({dataset: {...dataset, generationId: null}, subjects: [subject('valid')],
            selection_coverage: []}).failures).toEqual([
            {subject: 'dataset', code: 'dataset', message: 'No immutable dataset snapshot is available.'}
        ]);
        expect(summarizeLabelDependencyCoverage({dataset, subjects: [], selection_coverage: []}).failures).toEqual([
            {subject: 'dataset', code: 'dataset', message: 'No stored samples are available for dependency validation.'}
        ]);
    });

    it.each(['pending', 'invalid'] as const)('keeps %s inference coverage blocking even with complete label enumeration and valid stored annotations', status => {
        const result = summarizeLabelDependencyCoverage({dataset, subjects: [subject('valid')], selection_coverage: [{
            targetId: 'target', generatorId: 'g', viewId: 'v', status: 'complete', total: '1', checked: 1,
            annotationResolution: {status, exhaustive: 0, pending: status === 'pending' ? 1 : 0, invalid: status === 'invalid' ? 1 : 0}
        }]});
        expect(result.failures).toEqual([expect.objectContaining({code: 'enumeration',
            message: expect.stringContaining(`Configuration inference coverage is ${status}`)})]);
        expect(result.counts.samples_checked).toBe(1);
    });
});
