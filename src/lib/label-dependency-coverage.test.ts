import {describe, expect, it} from 'vitest';
import {Ability, Area, Scope} from 'edugraph-ts/generated';
import {labelDependencyCoverage} from '../validation/label-dependency-coverage.ts';
import {createLabelDependencyEvaluator} from './label-dependencies.ts';
import {ResolvedLabelContractError} from './label-contracts.ts';
import {assessLabelDependencyCoverage, assertLabelDependencyCoverage, LABEL_DEPENDENCY_COVERAGE_HASH,
    LabelDependencyCoverageError, summarizeLabelDependencyCoverage,
    type LabelDependencyCoverageInput} from './label-dependency-coverage.ts';

const evaluator = createLabelDependencyEvaluator();
const labels: string[] = [Area.Addition, Scope.IntegerNumbers, Scope.ArabicNumerals, Scope.BaseTenBlocks, Scope.Base10,
    Scope.NumbersWithoutNegatives, Scope.NumbersWithoutZero, Scope.TwoOperands,
    Scope.SingleDigitSmallestOperand, Scope.SingleDigitLargestOperand];
const input = (extra: Partial<LabelDependencyCoverageInput> = {}): LabelDependencyCoverageInput => ({
    generatorId: 'unreviewed-producer', viewId: 'unreviewed-projection', labels, ...extra
});
const assess = (extra: Partial<LabelDependencyCoverageInput> = {}) => assessLabelDependencyCoverage(input(extra));

describe('universal annotation dependency enforcement', () => {
    it('checks eligible annotations without registering a generator, view, payload, or adapter', () => {
        const result = assess();
        expect(result.status).toBe('checked');
        expect(result.completenessEnforced).toBe(true);
        expect(result.checkedFacets).toHaveLength(6);
        expect(result.reportOnlyFacets).toEqual(['LD-NUM-01/range']);
        expect(result.failures).toEqual([]);
        expect(result.coverageHash).toBe(LABEL_DEPENDENCY_COVERAGE_HASH);
        expect(result.coverageHash).toMatch(/^[a-f\d]{64}$/);
        expect(labelDependencyCoverage.scope).toBe('all-eligible-annotations');
    });

    it('does not enforce pure Formal completeness until an arithmetic/intuitive Area is present', () => {
        const annotations = Object.freeze([Area.Equation, Scope.IntegerNumbers]);
        const outside = assertLabelDependencyCoverage(input({labels: annotations}));
        expect(outside.status).toBe('outside_policy_scope');
        expect(outside.checkedFacets).toEqual([]);
        expect(outside.failures).toEqual([]);
        const active = assess({labels: annotations, resolvedAreas: [Area.Addition]});
        expect(active.status).toBe('checked');
        expect(active.failures.map(item => item.facet)).toEqual(['sign', 'zero', 'operandCount']);
        expect(active.reportOnlyFacets).toEqual(['LD-NUM-01/range']);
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
        ['unspecified representation', []],
        ['object quantities', [Scope.PhysicalNumbers]],
        ['Roman numerals', [Scope.RomanNumerals]],
        ['Arabic digit repertoire', [Scope.ArabicNumerals]],
        ['mixed objects and digits', [Scope.PhysicalNumbers, Scope.ArabicNumerals]]
    ])('does not invent notation completeness for %s', (_name, representation) => {
        const annotations = [Area.NumericOrder, Scope.IntegerNumbers, Scope.NumbersWithoutNegatives,
            Scope.NumbersWithoutZero, ...representation];
        const original = [...annotations];
        const result = assertLabelDependencyCoverage(input({labels: annotations}));
        expect(result.failures).toEqual([]);
        expect(result.checkedFacets).toEqual(['LD-NUM-01/numberKind', 'LD-NUM-01/sign', 'LD-NUM-01/zero']);
        expect(result.reportOnlyFacets).toEqual(['LD-NUM-01/range']);
        expect(annotations).toEqual(original);
    });

    it.each([Scope.RodNumerals, Scope.BaseTenBlocks, Scope.ScientificExponentNotation])(
        'enforces positional base evidence from %s without requiring numeral labels', representation => {
            const annotations = [Area.NumericOrder, Scope.IntegerNumbers, Scope.NumbersWithoutNegatives,
                Scope.NumbersWithoutZero, representation];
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
        expect(oneDigitLabel.failures).toEqual([]);
        const noDigitLabels = assess({labels: labels.filter(label => label !== Scope.SingleDigitLargestOperand
            && label !== Scope.SingleDigitSmallestOperand)});
        expect(noDigitLabels.failures).toEqual([expect.objectContaining({code: 'missing', facet: 'operandDigits'})]);
    });

    it.each([
        ['fraction', [Scope.FractionNumbers, Scope.ProperFractions]],
        ['decimal', [Scope.DecimalNumbers]],
        ['mixed integer/decimal/fraction', [Scope.IntegerNumbers, Scope.DecimalNumbers, Scope.FractionNumbers, Scope.ProperFractions]],
        ['mixed integer/decimal/rational', [Scope.IntegerNumbers, Scope.DecimalNumbers, Scope.RationalNumbers]]
    ])('does not enforce operand digits on finalized %s annotations', (_name, kinds) => {
        const annotations = [...labels.filter(label => label !== Scope.IntegerNumbers
            && label !== Scope.SingleDigitSmallestOperand && label !== Scope.SingleDigitLargestOperand), ...kinds];
        const original = [...annotations];
        const result = assess({labels: annotations});
        expect(result.status).toBe('checked');
        expect(result.completenessEnforced).toBe(true);
        expect(result.failures).toEqual([]);
        expect(result.checkedFacets).toContain('LD-OPERANDS-01/operandCount');
        expect(result.checkedFacets.some(facet => facet.endsWith('/operandDigits'))).toBe(false);
        expect(result.reportOnlyFacets).toEqual(['LD-NUM-01/range']);
        expect(annotations).toEqual(original);
    });

    it.each([Scope.DecimalNumbers, Scope.TenthDecimals, Scope.HundredthDecimals, Scope.ThousandthDecimals])(
        'enforces integer widths alongside finalized decimal representation %s', representation => {
            const annotations = [...labels.filter(label => label !== Scope.SingleDigitSmallestOperand
                && label !== Scope.SingleDigitLargestOperand), representation];
            const original = [...annotations];
            const result = assess({labels: annotations});
            expect(result.failures).toEqual([
                expect.objectContaining({ruleId: 'LD-OPERANDS-02', code: 'missing', facet: 'operandDigits'})
            ]);
            expect(() => assertLabelDependencyCoverage(input({labels: annotations})))
                .toThrow(LabelDependencyCoverageError);
            expect(assess({labels: [...annotations, Scope.TwoDigitSmallestOperand]}).failures).toEqual([]);
            expect(result.reportOnlyFacets).toEqual(['LD-NUM-01/range']);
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

    it('preserves the complete positive Area allowlist and enforces algebra exclusions outside it', () => {
        expect(assess({labels: [...labels, Area.AlgebraicExpression]}).status).toBe('checked');
        const outside = assess({labels: [...labels, Area.EquationSolving, Scope.NumbersWithZero]});
        expect(outside.status).toBe('outside_policy_scope');
        expect(outside.failures.map(item => [item.ruleId, item.facet])).toEqual([
            ['LD-ALGEBRA-POLARITY-01', 'sign'], ['LD-ALGEBRA-POLARITY-01', 'zero']
        ]);
        expect(assess({resolvedAreas: [Area.EquationSolving]}).status).toBe('outside_policy_scope');
    });

    it.each(['sample', 'selection'] as const)('rejects algebra polarity claims in %s annotations', kind => {
        const annotations = [Area.AlgebraicExpression, Scope.RationalNumbers];
        expect(assess({kind, labels: annotations}).failures).toEqual([]);
        expect(assess({kind, labels: [...annotations, Scope.NumbersWithoutZero]}).failures)
            .toEqual([expect.objectContaining({code: 'contradiction', ruleId: 'LD-ALGEBRA-POLARITY-01', facet: 'zero'})]);
        expect(() => assertLabelDependencyCoverage(input({kind, labels: [Area.EquationSolving, Scope.NumbersWithoutNegatives]})))
            .toThrow('LD-ALGEBRA-POLARITY-01/sign');
    });

    it.each([
        {name: 'symbolic structure', areas: [Area.AlgebraicExpression], status: 'outside_policy_scope'},
        {name: 'bound substitution with arithmetic', areas: [Area.NumericSubstitution, Area.Addition], status: 'outside_policy_scope'},
        {name: 'equation solving with arithmetic', areas: [Area.EquationSolving, Area.Addition], status: 'outside_policy_scope'}
    ])('strictly rejects range claims for $name in stored and admitted annotations', ({areas, status}) => {
        const annotations = Object.freeze([...areas, Scope.RationalNumbers, Scope.ArabicNumerals]);
        const forbidden = Object.freeze([...annotations, Scope.NumbersLarger20, Scope.NumbersSmaller100]);
        for (const kind of ['sample', 'selection'] as const) {
            const clean = assertLabelDependencyCoverage(input({kind, labels: annotations}));
            expect(clean.status).toBe(status);
            expect([...clean.checkedFacets, ...clean.reportOnlyFacets]
                .some(facet => /\/(range|sign|zero)$/.test(facet))).toBe(false);
            const result = assess({kind, labels: forbidden});
            expect(result.status).toBe(status);
            expect(result.failures).toEqual([
                expect.objectContaining({code: 'contradiction', ruleId: 'LD-ALGEBRA-RANGE-01', facet: 'range'})
            ]);
            expect(() => assertLabelDependencyCoverage(input({kind, labels: forbidden})))
                .toThrow('LD-ALGEBRA-RANGE-01/range');
        }
        expect(forbidden).toEqual([...annotations, Scope.NumbersLarger20, Scope.NumbersSmaller100]);
    });

    it('enforces algebra range exclusions from resolved Areas when stored Area annotations are incomplete', () => {
        const annotations = Object.freeze([Area.Addition, Scope.IntegerNumbers, Scope.NumbersSmaller10]);
        const result = assess({labels: annotations, resolvedAreas: [Area.Addition, Area.EquationSolving]});
        expect(result.status).toBe('outside_policy_scope');
        expect(result.failures).toEqual([
            expect.objectContaining({code: 'contradiction', ruleId: 'LD-ALGEBRA-RANGE-01', facet: 'range'})
        ]);
        expect(() => assertLabelDependencyCoverage(input({labels: annotations,
            resolvedAreas: [Area.Addition, Area.EquationSolving]}))).toThrow(LabelDependencyCoverageError);
        expect(annotations).toEqual([Area.Addition, Scope.IntegerNumbers, Scope.NumbersSmaller10]);
    });

    it.each([
        [Area.ArithmeticExpression, Area.Term],
        [Area.Equation, Area.Addition],
        [Area.CommutativeLaw, Area.Addition]
    ])('keeps missing ranges advisory for the arithmetic context %s + %s', (first, second) => {
        const annotations = Object.freeze([first, second, Scope.IntegerNumbers, Scope.ArabicNumerals,
            Scope.NumbersWithoutNegatives, Scope.NumbersWithoutZero, Scope.TwoOperands, Scope.SingleDigitLargestOperand]);
        const result = assertLabelDependencyCoverage(input({labels: annotations}));
        expect(result.status).toBe('checked');
        expect(result.reportOnlyFacets).toEqual(['LD-NUM-01/range']);
        expect(assertLabelDependencyCoverage(input({labels: [...annotations, Scope.NumbersSmaller10]})).failures).toEqual([]);
    });

    it('keeps decimal base completeness and the independent algebra polarity exclusions intact', () => {
        const annotations = [Area.AlgebraicExpression, Area.Addition, Scope.ArabicNumerals, Scope.DecimalNumbers, Scope.TwoOperands];
        expect(assess({labels: annotations}).failures).toEqual([
            expect.objectContaining({code: 'missing', ruleId: 'LD-DECIMAL-01', facet: 'base'})
        ]);
        const complete = [...annotations, Scope.Base10];
        expect(assertLabelDependencyCoverage(input({labels: complete})).reportOnlyFacets).toEqual([]);
        const result = assess({labels: [...complete, Scope.NumbersSmaller5,
            Scope.NumbersWithoutNegatives, Scope.NumbersWithZero]});
        expect(result.failures.map(failure => [failure.ruleId, failure.facet]).sort()).toEqual([
            ['LD-ALGEBRA-POLARITY-01', 'sign'], ['LD-ALGEBRA-POLARITY-01', 'zero'],
            ['LD-ALGEBRA-RANGE-01', 'range']
        ]);
    });

    it.each([Area.UnknownVariable, Area.GeneralizedVariable])(
        'excludes ranges for %s without inventing a polarity exclusion or changing annotations', role => {
            const actual = Object.freeze([role, Ability.Interpretation]);
            expect(assertLabelDependencyCoverage(input({labels: actual})).checkedFacets).toEqual([]);
            const numeric = Object.freeze([...actual, Area.Addition, Scope.RationalNumbers, Scope.ArabicNumerals, Scope.TwoOperands]);
            const incomplete = assess({labels: numeric});
            expect(incomplete.failures.map(failure => [failure.code, failure.facet])).toEqual([
                ['missing', 'sign'], ['missing', 'zero']
            ]);
            expect(incomplete.reportOnlyFacets).toEqual([]);
            const complete = Object.freeze([...numeric, Scope.NumbersWithoutNegatives, Scope.NumbersWithoutZero]);
            expect(assertLabelDependencyCoverage(input({labels: complete})).failures).toEqual([]);
            const forbidden = Object.freeze([...complete, Scope.NumbersSmaller10]);
            expect(assess({labels: forbidden}).failures).toEqual([
                expect.objectContaining({code: 'contradiction', ruleId: 'LD-ALGEBRA-RANGE-01', facet: 'range'})
            ]);
            expect(() => assertLabelDependencyCoverage(input({labels: forbidden})))
                .toThrow('LD-ALGEBRA-RANGE-01/range');
            expect(actual).toEqual([role, Ability.Interpretation]);
            expect(forbidden).toEqual([...complete, Scope.NumbersSmaller10]);
        });

    it.each([Area.StatisticalVariable, Area.RandomVariable])(
        'keeps %s outside the symbolic variable-role range exclusion', role => {
            const annotations = Object.freeze([role, Area.Addition, Scope.RationalNumbers,
                Scope.NumbersWithoutNegatives, Scope.NumbersWithoutZero, Scope.NumbersSmaller20]);
            const result = assertLabelDependencyCoverage(input({labels: annotations}));
            expect(result.status).toBe('outside_policy_scope');
            expect(result.failures).toEqual([]);
            expect(annotations).toContain(Scope.NumbersSmaller20);
        });

    it('keeps numeric ratio tables in range classification despite their algebraic representation Scope', () => {
        const annotations = Object.freeze([Area.RatioAntecedentInterpretation, Area.RatioConsequentInterpretation,
            Scope.TabularAlgebraicRepresentation, Scope.ArabicNumerals, Scope.Base10, Scope.RationalNumbers,
            Scope.NumbersWithoutNegatives, Scope.NumbersWithoutZero, Ability.ProcedureInversion]);
        const missingRange = assertLabelDependencyCoverage(input({labels: annotations}));
        expect(missingRange.status).toBe('checked');
        expect(missingRange.reportOnlyFacets).toEqual(['LD-NUM-01/range']);
        const ranged = assertLabelDependencyCoverage(input({labels: [...annotations, Scope.NumbersSmaller20]}));
        expect(ranged.failures).toEqual([]);
        expect(ranged.reportOnlyFacets).toEqual(['LD-NUM-01/range']);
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
        expect(result.reportOnlyFacets).toHaveLength(5);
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

describe('strict annotation report summary', () => {
    const subject = (id: string, extra: Partial<LabelDependencyCoverageInput> = {}) => {
        const base = input(extra);
        return {...base, kind: base.kind ?? 'sample' as const, id, targetId: 'target',
            evaluation: evaluator.evaluate(base.labels, base.resolvedAreas)};
    };
    const dataset = {status: 'available', generationId: 'immutable-generation'};

    it('counts every eligible sample as checked and distinguishes pre-draw selections', () => {
        const subjects = [subject('valid'), subject('invalid', {labels: []}), subject('outside', {labels: [Area.EquationSolving]}),
            subject('new-producer', {generatorId: 'new'}), subject('selection', {kind: 'selection', labels: [Area.Addition, Scope.IntegerNumbers]})];
        const result = summarizeLabelDependencyCoverage({dataset, subjects, selection_coverage: []});
        expect(result.counts).toMatchObject({checked: 3, samples_checked: 2, selections_checked: 1,
            outside_policy_scope: 1, invalid_context: 1, checked_facets: 12, report_only_facets: 7});
        expect(result.failures).toContainEqual(expect.objectContaining({subject: 'invalid', code: 'context'}));
        expect(result.coverage_hash).toBe(LABEL_DEPENDENCY_COVERAGE_HASH);
        expect(result.report_only_facets).toEqual(['range']);
        expect(result.report_only_completeness_kinds).toEqual(['selection']);
        expect(summarizeLabelDependencyCoverage({dataset, subjects: [...subjects].reverse(), selection_coverage: []})).toEqual(result);
    });

    it('keeps forbidden algebra ranges blocking while arithmetic range omissions remain report-only', () => {
        const algebra = [Area.AlgebraicExpression, Scope.RationalNumbers, Scope.NumbersSmaller10];
        const subjects = [subject('stored-algebra', {labels: algebra}),
            subject('future-algebra', {kind: 'selection', labels: [Area.EquationSolving, Area.Addition, Scope.NumbersSmaller10]}),
            subject('arithmetic', {labels})];
        const result = summarizeLabelDependencyCoverage({dataset, subjects, selection_coverage: []});
        expect(result.failures).toEqual([
            expect.objectContaining({subject: 'future-algebra', code: 'contradiction', ruleId: 'LD-ALGEBRA-RANGE-01', facet: 'range'}),
            expect.objectContaining({subject: 'stored-algebra', code: 'contradiction', ruleId: 'LD-ALGEBRA-RANGE-01', facet: 'range'})
        ]);
        expect(result.counts).toMatchObject({checked: 1, outside_policy_scope: 2, failures: 2, report_only_facets: 1});
        expect(result.subjects.find(value => value.id === 'arithmetic')?.reportOnlyFacets).toEqual(['LD-NUM-01/range']);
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
