import {beforeAll, describe, expect, it} from 'vitest';
import {readFileSync} from 'node:fs';
import {Ability, Area, Scope, bundledContext} from 'edugraph-ts/generated';
import {createOntologyContext, RELATION_IRIS, type OntologyStatement} from 'edugraph-ts/core';
import {labelDependencies} from '../validation/label-dependencies.ts';
import {labelDependencyActivation} from '../validation/label-dependency-activation.ts';
import {labelDependencyFacets} from '../validation/label-dependency-selections.ts';
import type {CompiledLabelDependencyGraph as LabelDependencyGraph} from '../types/label-dependencies.ts';
import {compileLabelDependencyGraph, createLabelDependencyEvaluator, validateLabelDependencyGraph} from './label-dependencies.ts';

const evaluator = createLabelDependencyEvaluator();
const graph = (): LabelDependencyGraph => compileLabelDependencyGraph();
const triggerLeaves = (trigger: any): any[] => 'any' in trigger ? trigger.any.flatMap(triggerLeaves)
    : 'all' in trigger ? trigger.all.flatMap(triggerLeaves) : [trigger];
const reverseTrigger = (trigger: any): void => {
    const children = trigger.any ?? trigger.all;
    if (children) {children.reverse(); children.forEach(reverseTrigger);}
};
const core = (labels: readonly string[]) => evaluator.evaluate([Area.Addition, ...labels]);
const assessment = (labels: readonly string[], facet: string) => core(labels).assessments.find(item => item.facet === facet)!;

describe('ontology entity and relation authoring', () => {
    it('preserves the frozen v1 contract across complete numeric combinations and mixed Area contexts', () => {
        const reconstructed = createLabelDependencyEvaluator({...labelDependencies,
            relations: labelDependencies.relations.filter(relation => !relation.id.includes('-area-'))}, bundledContext,
            {...labelDependencyActivation, exemptions: []});
        const previous = createLabelDependencyEvaluator(JSON.parse(readFileSync(
            new URL('./fixtures/label-dependency-contract.v1.json', import.meta.url), 'utf8')));
        const candidates = [Scope.IntegerNumbers, Scope.FractionNumbers, Scope.DecimalNumbers, Scope.ArabicNumerals,
            Scope.TwoOperands, Scope.SingleDigitLargestOperand, Scope.ProperFractions, Scope.Base10,
            Scope.NumbersWithoutZero, Scope.NumbersWithZero];
        const contexts = [[Area.Addition], [Area.NumericOrder], [Area.DecimalNotation],
            [Area.AlgebraicExpression, Area.Addition], [Area.UnknownVariable, Area.Addition],
            [Area.EquationSolving, Area.Addition]];
        for (let mask = 0; mask < 2 ** candidates.length; mask++) {
            const labels = candidates.filter((_, index) => mask & (1 << index));
            for (const areas of contexts) expect(reconstructed.evaluate([...areas, ...labels]))
                .toEqual(previous.evaluate([...areas, ...labels]));
        }
    });

    it('keeps six diagnostic rules while using ontology entities and 22 flat alternatives', () => {
        expect(labelDependencies.relations).toHaveLength(22);
        expect(graph().rules).toHaveLength(6);
        expect(labelDependencies.entities.every(iri => bundledContext.lookupDescriptor(iri))).toBe(true);
        expect(labelDependencies.relations.filter(relation => relation.ruleId === 'LD-OPERANDS-02'))
            .toHaveLength(4);
        expect(labelDependencies.relations.filter(relation => relation.ruleId === 'LD-OPERANDS-02')
            .every(relation => relation.inputs.length === 3)).toBe(true);
    });

    it('selects the same 18 eligible operand widths through their ontology root', () => {
        const legacy: LabelDependencyGraph = JSON.parse(readFileSync(
            new URL('./fixtures/label-dependency-contract.v1.json', import.meta.url), 'utf8'));
        const legacyWidths = legacy.facets.operandDigits;
        if (!('labels' in legacyWidths)) throw new Error('The frozen contract must retain its explicit width candidates.');
        const descriptors = bundledContext.descriptors().filter(record => bundledContext.isLabelEligible(record.iri));
        const prior = descriptors.filter(record => legacyWidths.labels.some(label =>
            [record.iri, ...bundledContext.traverse(record.iri, RELATION_IRIS.specializes)].includes(label)))
            .map(record => record.iri).sort();
        const current = descriptors.filter(record =>
            bundledContext.traverse(record.iri, RELATION_IRIS.structures).includes(Scope.OperandDigitCount))
            .map(record => record.iri).sort();
        expect(labelDependencyFacets.operandDigits).toEqual({root: Scope.OperandDigitCount});
        expect(current).toHaveLength(18);
        expect(current).toEqual(prior);
        for (const width of current) {
            expect(core([Scope.IntegerNumbers, Scope.TwoOperands, width]).assessments
                .find(item => item.facet === 'operandDigits')).toMatchObject({status: 'satisfied', labels: [width]});
        }
    });

    it('allows reciprocal and self dependencies without inferring missing labels', () => {
        const cyclic = {...labelDependencies, relations: [
            {id: 'kind-range', ruleId: 'kind-range', inputs: [{selection: {root: Scope.NumericSpace}, source: 'annotations' as const}],
                outputs: [{root: Scope.NumericRange}]},
            {id: 'range-kind', ruleId: 'range-kind', inputs: [{selection: {root: Scope.NumericRange}, source: 'annotations' as const}],
                outputs: [{root: Scope.NumericSpace}]},
            {id: 'kind-self', ruleId: 'kind-self', inputs: [{selection: {root: Scope.NumericSpace}, source: 'annotations' as const}],
                outputs: [{root: Scope.NumericSpace}]}
        ]};
        const result = createLabelDependencyEvaluator(cyclic).evaluate([Area.Addition, Scope.IntegerNumbers]);
        expect(result.triggers.find(trigger => trigger.ruleId === 'range-kind')?.status).toBe('absent');
        expect(result.assessments.map(item => [item.ruleId, item.status])).toEqual([
            ['kind-range', 'missing'], ['kind-self', 'satisfied']
        ]);
    });

    it('normalizes node and relation order without changing policy identity', () => {
        const reordered = structuredClone(labelDependencies);
        reordered.entities.reverse();
        reordered.relations.reverse();
        for (const relation of reordered.relations) {
            (relation.inputs as any[]).reverse();
            (relation.outputs as any[]).reverse();
        }
        expect(createLabelDependencyEvaluator(reordered).policyHash).toBe(evaluator.policyHash);
    });

    it('keeps output alternatives as any matching specialization, never all output labels', () => {
        const result = evaluator.evaluate([Area.Addition, Scope.ProperFractions]);
        expect(result.assessments.find(item => item.facet === 'fractionMagnitude'))
            .toMatchObject({status: 'satisfied', labels: [Scope.ProperFractions]});
    });

    it.each([
        ['graph object', (_value: any) => null],
        ['version', (value: any) => ({...value, version: 3})],
        ['unknown field', (value: any) => ({...value, other: true})],
        ['entities type', (value: any) => ({...value, entities: null})],
        ['empty entities', (value: any) => ({...value, entities: []})],
        ['unknown entity', (value: any) => ({...value, entities: [...value.entities, 'unknown']})],
        ['duplicate entity', (value: any) => ({...value, entities: [...value.entities, value.entities[0]]})],
        ['undeclared entity', (value: any) => ({...value, entities: value.entities.filter((iri: string) => iri !== Scope.NumericSpace)})],
        ['relations type', (value: any) => ({...value, relations: null})],
        ['relation object', (value: any) => ({...value, relations: [null]})],
        ['relation ID', (value: any) => {value.relations[0].id = ''; return value;}],
        ['rule ID', (value: any) => {delete value.relations[0].ruleId; return value;}],
        ['duplicate relation', (value: any) => {value.relations.push(value.relations[0]); return value;}],
        ['relation extra field', (value: any) => {value.relations[0].other = true; return value;}],
        ['input list', (value: any) => {value.relations[0].inputs = []; return value;}],
        ['input object', (value: any) => {value.relations[0].inputs = [null]; return value;}],
        ['input extra field', (value: any) => {value.relations[0].inputs[0].other = true; return value;}],
        ['unknown source', (value: any) => {value.relations[0].inputs[0].source = 'payload'; return value;}],
        ['selection object', (value: any) => {value.relations[0].inputs[0].selection = null; return value;}],
        ['selection choice', (value: any) => {value.relations[0].inputs[0].selection.labels = [Scope.IntegerNumbers]; return value;}],
        ['selection extra field', (value: any) => {value.relations[0].inputs[0].selection.other = true; return value;}],
        ['empty label selection', (value: any) => {value.relations[0].inputs[0].selection = {labels: []}; return value;}],
        ['unknown label selection', (value: any) => {value.relations[0].inputs[0].selection = {labels: ['unknown']}; return value;}],
        ['annotation ignore', (value: any) => {value.relations[0].inputs[0].ignore = [Scope.DecimalNumbers]; return value;}],
        ['within object', (value: any) => {value.relations[0].inputs[0].within = null; return value;}],
        ['within extra field', (value: any) => {value.relations[0].inputs[0].within = {root: Scope.IntegerNumbers, other: true}; return value;}],
        ['within ignore', (value: any) => {value.relations[0].inputs[0].within = {root: Scope.IntegerNumbers, ignore: []}; return value;}],
        ['unregistered diagnostic', (value: any) => {value.relations[0].inputs[0].selection = {root: Scope.IntegerNumbers}; return value;}],
        ['Area alternatives', (value: any) => {value.relations[4].inputs[0].source = 'areas'; return value;}],
        ['Area within', (value: any) => {value.relations[5].inputs[0].within = {root: Scope.IntegerNumbers}; return value;}],
        ['Area empty ignore', (value: any) => {value.relations[5].inputs[0].ignore = []; return value;}],
        ['Area unknown ignore', (value: any) => {value.relations[5].inputs[0].ignore = ['unknown']; return value;}],
        ['outputs', (value: any) => {value.relations[0].outputs = []; return value;}],
        ['different alternative outputs', (value: any) => {value.relations[0].outputs = [{root: Scope.NumericBase}]; return value;}]
    ])('rejects malformed entity graph: %s', (_name, mutate) => {
        expect(() => compileLabelDependencyGraph(mutate(structuredClone(labelDependencies)) as any)).toThrow('Label dependency graph:');
    });

    it.each([
        ['object', (_value: any) => null],
        ['version', (value: any) => ({...value, version: 2})],
        ['unknown field', (value: any) => ({...value, other: true})],
        ['advisory facets', (value: any) => ({...value, reportOnlyFacets: ['unknown']})],
        ['advisory kinds', (value: any) => ({...value, reportOnlyCompletenessKinds: ['sample']})],
        ['exclusions type', (value: any) => ({...value, exclusions: null})],
        ['conflicts type', (value: any) => ({...value, conflicts: null})],
        ['exclusion object', (value: any) => ({...value, exclusions: [null]})],
        ['exclusion field', (value: any) => {value.exclusions[0].other = true; return value;}],
        ['alternatives', (value: any) => {value.exclusions[0].alternatives = []; return value;}],
        ['alternative object', (value: any) => {value.exclusions[0].alternatives = [null]; return value;}],
        ['alternative field', (value: any) => {value.exclusions[0].alternatives[0].other = true; return value;}]
    ])('rejects malformed activation: %s', (_name, mutate) => {
        expect(() => compileLabelDependencyGraph(labelDependencies,
            mutate(structuredClone(labelDependencyActivation)) as any)).toThrow('Label dependency graph:');
    });

    it('validates the diagnostic catalog and requires unambiguous selector names', () => {
        for (const facets of [null, {invalid: null}, {...labelDependencyFacets, other: labelDependencyFacets.numeric}]) {
            expect(() => compileLabelDependencyGraph(labelDependencies, labelDependencyActivation, bundledContext, facets as any))
                .toThrow('Label dependency graph:');
        }
    });

    it('continues to validate compiled caller contracts and rejects a missing contract', () => {
        expect(() => validateLabelDependencyGraph(graph())).not.toThrow();
        expect(() => validateLabelDependencyGraph(null as any)).toThrow('Label dependency graph: unsupported version.');
    });
});

describe('label dependency context gate', () => {
    it.each([Area.Addition, Area.NumericOrder, Area.DecimalNotation, Area.ArithmeticExpression])('admits arithmetic/intuitive descendants including shared formal ancestry: %s', area => {
        expect(evaluator.evaluate([area]).context.status).toBe('eligible');
    });

    it.each([Area.Equation, Area.Inequality, Area.SignNotation, Area.AlgebraicExpression])(
        'leaves pure Formal context %s outside coverage even with numeric annotations', area => {
            const result = evaluator.evaluate([area, Scope.IntegerNumbers]);
            expect(result.context).toEqual({status: 'outside_policy_scope', areas: [area], outsideAreas: []});
            expect(result.errors).toEqual([]);
            expect(result.triggers).toEqual([]);
            expect(result.assessments).toEqual([]);
        });

    it('uses the authoritative Area context for the required arithmetic/intuitive witness', () => {
        const labels = [Area.Equation, Scope.IntegerNumbers];
        const original = [...labels];
        const result = evaluator.evaluate(labels, [Area.Addition]);
        expect(result.context).toEqual({status: 'eligible', areas: [Area.Addition, Area.Equation], outsideAreas: []});
        expect(result.assessments.find(item => item.facet === 'numberKind')?.status).toBe('satisfied');
        expect(labels).toEqual(original);
    });

    it('retains algebra prohibitions outside the new completeness gate', () => {
        const result = evaluator.evaluate([Area.AlgebraicExpression, Scope.IntegerNumbers,
            Scope.NumbersSmaller100, Scope.NumbersWithZero]);
        expect(result.context.status).toBe('outside_policy_scope');
        expect(result.assessments).toEqual([]);
        expect(result.conflicts.map(item => [item.ruleId, item.facet])).toEqual([
            ['LD-ALGEBRA-POLARITY-01', 'zero'], ['LD-ALGEBRA-RANGE-01', 'range']
        ]);
    });

    it('preserves low-level all-Area-only contracts when the additional witness is omitted', () => {
        const value = graph();
        delete (value.context as any).anyAreasWithin;
        const legacy = createLabelDependencyEvaluator(value);
        expect(legacy.evaluate([Area.Equation, Scope.IntegerNumbers]).context.status).toBe('eligible');
        expect(legacy.policyHash).not.toBe(evaluator.policyHash);
    });

    it('normalizes witness roots and binds their meaning to policy identity', () => {
        const value = graph();
        (value.context as any).anyAreasWithin = [Area.IntuitiveMathematics, Area.Arithmetic, Area.Arithmetic];
        expect(createLabelDependencyEvaluator(value).policyHash).toBe(evaluator.policyHash);
        (value.context as any).anyAreasWithin = [Area.FormalMathematics];
        const formal = createLabelDependencyEvaluator(value);
        expect(formal.policyHash).not.toBe(evaluator.policyHash);
        expect(formal.evaluate([Area.Equation]).context.status).toBe('eligible');
        expect(formal.evaluate([Area.Addition]).context.status).toBe('outside_policy_scope');
    });

    it('uses every resolved Area and accepts the intended algebraic-expression arithmetic context', () => {
        expect(evaluator.evaluate([Area.AlgebraicExpression, Area.Addition, Area.Equation]).context).toEqual({
            status: 'eligible', areas: [Area.Addition, Area.AlgebraicExpression, Area.Equation].sort(), outsideAreas: []
        });
        for (const outside of [Area.EquationSolving, Area.AlgebraicModeling]) {
            const result = evaluator.evaluate([Area.AlgebraicExpression, Area.Addition, outside]);
            expect(result.context.status).toBe('outside_policy_scope');
            expect(result.context.outsideAreas).toEqual([outside]);
            expect(result.assessments).toEqual([]);
            expect(result.conflicts).toEqual([]);
        }
    });

    it('rejects empty, unknown, and ineligible label sets even when an outside Area is present', () => {
        expect(evaluator.evaluate([]).context.status).toBe('invalid_context');
        expect(evaluator.evaluate([Scope.IntegerNumbers]).errors).toContain('At least one resolved Area is required.');
        const result = evaluator.evaluate([Area.EquationSolving, 'unknown', Area.Arithmetic]);
        expect(result.context.status).toBe('invalid_context');
        expect(result.errors).toEqual([`Ineligible descriptor '${Area.Arithmetic}'.`, "Unknown descriptor 'unknown'."]);
    });

    it('uses authoritative resolved Areas without adding them as annotation claims', () => {
        const labels = [Area.Addition, Scope.IntegerNumbers];
        expect(evaluator.evaluate(labels, [Area.EquationSolving]).context.status).toBe('outside_policy_scope');
        const allowed = evaluator.evaluate(labels, [Area.Equation]);
        expect(allowed.context.areas).toEqual([Area.Addition, Area.Equation]);
        expect(allowed.assessments.flatMap(item => item.labels)).not.toContain(Area.Equation);
        expect(evaluator.evaluate(labels, [Scope.Base10]).errors)
            .toContain(`Resolved context label '${Scope.Base10}' is not an Area.`);
        expect(labels).toEqual([Area.Addition, Scope.IntegerNumbers]);
    });

    it('requires numeric and operand families from addition without inventing frame or explanation obligations', () => {
        const result = evaluator.evaluate([Area.Addition, Area.Equation, Ability.TextualArticulation]);
        expect(result.context.status).toBe('eligible');
        expect(result.assessments.map(item => item.facet)).toEqual(['numberKind', 'range', 'sign', 'zero', 'operandCount']);
        expect(result.assessments.every(item => item.status === 'missing')).toBe(true);
        expect(result.triggers.filter(trigger => trigger.status === 'present').map(trigger => trigger.ruleId))
            .toEqual(['LD-NUM-01', 'LD-OPERANDS-01']);
    });
});

describe('annotation dependency assessment', () => {
    it('reports required families without inventing a label value or mutating annotations', () => {
        const labels = [Scope.IntegerNumbers];
        const before = [...labels];
        const result = core(labels);
        expect(result.triggers.find(trigger => trigger.ruleId === 'LD-NUM-01')).toEqual({
            ruleId: 'LD-NUM-01', status: 'present', labels: [Area.Addition, Scope.IntegerNumbers]
        });
        expect(result.assessments).toHaveLength(5);
        expect(assessment(labels, 'zero')).toEqual({ruleId: 'LD-NUM-01', facet: 'zero', status: 'missing', labels: [],
            reason: 'No label from the required annotation family is present.'});
        expect(assessment(labels, 'numberKind').status).toBe('satisfied');
        expect(result.assessments.every(item => ['missing', 'satisfied'].includes(item.status))).toBe(true);
        expect(labels).toEqual(before);
    });

    it.each([Scope.ArabicNumerals, Scope.TwoOperands, Scope.SingleDigitLargestOperand])(
        'recognizes numeric annotations outside the NumericAbstraction subtree: %s', label => {
            const result = core([label]);
            expect(result.triggers.find(item => item.ruleId === 'LD-NUM-01')!.status).toBe('present');
            expect(result.assessments.find(item => item.facet === 'numberKind')!.status).toBe('missing');
        });

    it.each([[Scope.TwoOperands, 'operandDigits'], [Scope.SingleDigitLargestOperand, 'operandCount']])(
        'requires the complementary operand annotation family for %s', (label, missing) => {
            expect(assessment([Scope.IntegerNumbers, label], missing).status).toBe('missing');
        });

    it('limits range checks to existing annotation presence without calculating replacement bounds', () => {
        const labels = [Scope.NumbersLarger10, Scope.NumbersSmaller1000];
        expect(assessment(labels, 'range')).toMatchObject({status: 'satisfied',
            labels: [Scope.NumbersLarger10, Scope.NumbersSmaller1000].sort(),
            reason: 'Range facet is present under existing semantics; no bounds were calculated.'});
        expect(assessment([Scope.IntegerNumbers], 'range')).toMatchObject({status: 'missing',
            reason: 'Missing range facet under existing semantics; no replacement bounds were calculated.'});
        expect(labels).toEqual([Scope.NumbersLarger10, Scope.NumbersSmaller1000]);
    });

    it.each([
        ['0/5', Scope.ProperFractions, Scope.NumbersWithZero, Scope.NumbersWithoutNegatives],
        ['-1/2', Scope.ProperFractions, Scope.NumbersWithoutZero, Scope.NumbersWithNegatives],
        ['3/2', Scope.ImproperFractions, Scope.NumbersWithoutZero, Scope.NumbersWithoutNegatives]
    ])('requires magnitude but no nonexhaustive unit classification for %s', (_example, magnitude, zero, sign) => {
        const result = core([magnitude, zero, sign]);
        expect(result.assessments.some(item => item.facet === 'fractionUnit')).toBe(false);
        expect(assessment([magnitude], 'fractionMagnitude').status).toBe('satisfied');
    });

    it('requires magnitude for a generic fraction and base for arbitrarily precise decimals', () => {
        expect(assessment([Scope.FractionNumbers], 'fractionMagnitude').status).toBe('missing');
        const result = core([Scope.DecimalNumbers]);
        expect(result.assessments.some(item => item.facet === 'decimalPrecision')).toBe(false);
        expect(assessment([Scope.DecimalNumbers], 'base').status).toBe('missing');
        expect(core([Scope.DecimalNumbers, Scope.Base10]).assessments.filter(item => item.facet === 'base')
            .every(item => item.status === 'satisfied')).toBe(true);
    });

    it.each([
        ['zero', Scope.NumbersWithZero, Scope.NumbersWithoutZero],
        ['sign', Scope.NumbersWithNegatives, Scope.NumbersWithoutNegatives],
        ['referenceFrames', Scope.SingleFrameOfReference, Scope.MultipleFramesOfReference]
    ])('detects contradictory %s annotations', (facet, left, right) => {
        expect(core([left, right, left]).conflicts).toEqual([expect.objectContaining({facet, labels: [left, right].sort()})]);
        expect(core([left]).conflicts).toEqual([]);
        const outside = evaluator.evaluate([Area.EquationSolving, left, right]).conflicts;
        expect(outside).toEqual(facet === 'referenceFrames' ? [] : [expect.objectContaining({
            ruleId: 'LD-ALGEBRA-POLARITY-01', facet, labels: [left, right].sort()
        })]);
    });

    it('permits legitimate mixed labels outside explicitly exclusive groups', () => {
        expect(core([Scope.IntegerNumbers, Scope.DecimalNumbers, Scope.ArabicNumerals, Scope.RomanNumerals,
            Scope.TwoOperands, Scope.FourOperands, Scope.SingleDigitLargestOperand, Scope.TwoDigitLargestOperand,
            Scope.ProperFractions, Scope.ImproperFractions, Scope.UnitFractions, Scope.NonUnitFractions]).conflicts).toEqual([]);
    });

    it('normalizes labels and authored order for deterministic diagnostics and identity', () => {
        const value = graph();
        (value as any).rules = [...value.rules].reverse();
        (value as any).facets = Object.fromEntries(Object.entries(value.facets).reverse());
        (value as any).conflicts = [...value.conflicts!].reverse().map(rule => ({...rule, labels: [...rule.labels].reverse()}));
        const custom = createLabelDependencyEvaluator(value);
        const labels = [Area.Addition, Scope.IntegerNumbers, Scope.ArabicNumerals, Scope.NumbersWithZero, Scope.NumbersWithoutZero];
        expect(custom.policyHash).toBe(evaluator.policyHash);
        expect(custom.evaluate(labels)).toEqual(evaluator.evaluate([...labels].reverse().concat(labels[0])));
        (value as any).conflicts = [];
        expect(createLabelDependencyEvaluator(value).policyHash).not.toBe(evaluator.policyHash);
    });

    it('binds immutable policy semantics even if the authored object changes later', () => {
        const value = graph();
        const custom = createLabelDependencyEvaluator(value);
        (value as any).context.allAreasWithin = [Area.Algebra];
        expect(custom.evaluate([Area.Addition]).context.status).toBe('eligible');
    });

    it('accepts repeated trigger alternatives without duplicating rule assessments', () => {
        const value = graph();
        (value as any).rules[0].when.any.push({family: 'numeric'});
        expect(createLabelDependencyEvaluator(value).evaluate([Area.Addition, Scope.IntegerNumbers]).assessments)
            .toEqual(evaluator.evaluate([Area.Addition, Scope.IntegerNumbers]).assessments);
    });

    it('normalizes duplicate conflict candidates without creating false conflicts', () => {
        const value = graph();
        (value as any).conflicts[0].labels.push(value.conflicts![0].labels[0]);
        expect(createLabelDependencyEvaluator(value).evaluate([Area.Addition, Scope.NumbersWithZero]).conflicts).toEqual([]);
    });

    it('supports explicit candidate families without making every family mutually exclusive', () => {
        const value = graph();
        (value as any).facets.zero = {labels: [Scope.NumbersWithZero, Scope.NumbersWithoutZero]};
        expect(createLabelDependencyEvaluator(value).evaluate([Area.Addition, Scope.NumbersWithZero, Scope.NumbersWithoutZero]).conflicts)
            .toHaveLength(1);
    });
});

describe('algebra annotation cutoff', () => {
    it.each([Area.AlgebraicExpression, Area.NumericSubstitution, Area.AlgebraicModeling, Area.EquationSolving])(
        'rejects either polarity family within %s, including a mixed arithmetic context', area => {
            const labels = [area, Area.Addition, Scope.IntegerNumbers];
            const result = evaluator.evaluate(labels);
            expect(result.conflicts).toEqual([]);
            expect(result.assessments.some(item => item.facet === 'sign' || item.facet === 'zero')).toBe(false);
            for (const [facet, claim] of [
                ['sign', Scope.NumbersWithNegatives], ['sign', Scope.NumbersWithoutNegatives],
                ['zero', Scope.NumbersWithZero], ['zero', Scope.NumbersWithoutZero]
            ]) {
                const annotations = [...labels, claim];
                const before = [...annotations];
                expect(evaluator.evaluate(annotations).conflicts).toContainEqual({
                    ruleId: 'LD-ALGEBRA-POLARITY-01', facet, labels: [claim],
                    reason: 'This annotation family is excluded in the resolved Area context.'
                });
                expect(annotations).toEqual(before);
            }
        });

    it.each([
        ['symbolic expression', Area.AlgebraicExpression],
        ['bound numerical substitution', Area.NumericSubstitution],
        ['algebraic substitution', Area.AlgebraicSubstitution],
        ['algebraic modeling', Area.AlgebraicModeling],
        ['equation solving', Area.EquationSolving]
    ])('excludes range completeness and claims for %s, including mixed arithmetic', (_name, area) => {
        const labels = [area, Area.Addition, Scope.IntegerNumbers];
        const missing = evaluator.evaluate(labels);
        expect(missing.assessments.some(item => item.facet === 'range')).toBe(false);
        expect(missing.conflicts).toEqual([]);
        const claims = [Scope.NumbersLargerZero, Scope.NumbersLarger10, Scope.NumbersSmaller100];
        for (const supplied of claims.map(claim => [claim]).concat([claims])) {
            const annotations = [...labels, ...supplied], before = [...annotations];
            const result = evaluator.evaluate(annotations);
            expect(result.assessments.some(item => item.facet === 'range')).toBe(false);
            expect(result.conflicts).toEqual([{
                ruleId: 'LD-ALGEBRA-RANGE-01', facet: 'range', labels: [...supplied].sort(),
                reason: 'This annotation family is excluded in the resolved Area context.'
            }]);
            expect(annotations).toEqual(before);
        }
    });

    it.each([Area.UnknownVariable, Area.GeneralizedVariable, Area.IndependentVariable, Area.DependentVariable,
        Area.Parameter, Area.FreeVariable, Area.BoundVariable, Area.VaryingVariable])(
        'excludes ranges for variable role %s while preserving its existing polarity policy', area => {
            const labels = [area, Area.Addition, Scope.IntegerNumbers];
            const missing = evaluator.evaluate(labels);
            expect(missing.context.status).toBe('eligible');
            expect(missing.assessments.some(item => item.facet === 'range')).toBe(false);
            expect(missing.assessments.filter(item => item.facet === 'sign' || item.facet === 'zero'))
                .toEqual(expect.arrayContaining([expect.objectContaining({facet: 'sign', status: 'missing'}),
                    expect.objectContaining({facet: 'zero', status: 'missing'})]));
            const polarity = [...labels, Scope.NumbersWithoutNegatives, Scope.NumbersWithoutZero];
            expect(evaluator.evaluate(polarity).conflicts).toEqual([]);
            const ranged = evaluator.evaluate([...polarity, Scope.NumbersLarger10, Scope.NumbersSmaller100]);
            expect(ranged.conflicts).toEqual([{
                ruleId: 'LD-ALGEBRA-RANGE-01', facet: 'range', labels: [Scope.NumbersLarger10, Scope.NumbersSmaller100].sort(),
                reason: 'This annotation family is excluded in the resolved Area context.'
            }]);
            expect(ranged.assessments.some(item => item.facet === 'range')).toBe(false);
        });

    it('applies the variable-role exclusion through authoritative resolved Areas', () => {
        const result = evaluator.evaluate([Area.Addition, Scope.IntegerNumbers, Scope.NumbersSmaller100], [Area.UnknownVariable]);
        expect(result.context.status).toBe('eligible');
        expect(result.conflicts).toEqual([expect.objectContaining({ruleId: 'LD-ALGEBRA-RANGE-01', facet: 'range'})]);
    });

    it('keeps statistical and random variables outside the range exclusion', () => {
        const variableAreas = [Area.StatisticalVariable, Area.RandomVariable];
        const value = graph();
        // These Areas are outside the production completeness allowlist, independently of the exclusion.
        const eligible = createLabelDependencyEvaluator({...value,
            context: {...value.context, allAreasWithin: [...value.context.allAreasWithin, ...variableAreas]}});
        for (const area of variableAreas) {
            const labels = [area, Area.Addition, Scope.IntegerNumbers];
            const outside = evaluator.evaluate([...labels, Scope.NumbersSmaller100]);
            expect(outside.context.status).toBe('outside_policy_scope');
            expect(outside.conflicts).toEqual([]);
            const missing = eligible.evaluate(labels);
            expect(missing.context.status).toBe('eligible');
            expect(missing.assessments.find(item => item.facet === 'range')?.status).toBe('missing');
            const present = eligible.evaluate([...labels, Scope.NumbersSmaller100]);
            expect(present.conflicts).toEqual([]);
            expect(present.assessments.find(item => item.facet === 'range')?.status).toBe('satisfied');
        }
    });

    it.each([Area.ArithmeticExpression, Area.CommutativeLaw, Area.AssociativeLaw, Area.DistributiveLaw,
        Area.FractionNumeratorInterpretation, Area.FractionDenominatorInterpretation,
        Area.RatioAntecedentInterpretation, Area.RatioConsequentInterpretation])(
        'retains numeric completeness and claims for the arithmetic/shared role %s', area => {
            const missing = evaluator.evaluate([area, Scope.IntegerNumbers]);
            expect(missing.assessments.filter(item => item.facet === 'sign' || item.facet === 'zero'))
                .toHaveLength(2);
            expect(missing.assessments.find(item => item.facet === 'range')?.status).toBe('missing');
            const labeled = evaluator.evaluate([area, Scope.IntegerNumbers, Scope.NumbersWithoutNegatives,
                Scope.NumbersWithoutZero, Scope.NumbersLarger10, Scope.NumbersSmaller100]);
            expect(labeled.conflicts).toEqual([]);
            expect(labeled.assessments.find(item => item.facet === 'range')).toMatchObject({status: 'satisfied',
                labels: [Scope.NumbersLarger10, Scope.NumbersSmaller100].sort()});
        });

    it('uses the full authoritative Area context and preserves other numeric facets', () => {
        const result = evaluator.evaluate([Area.Addition, Scope.IntegerNumbers, Scope.TwoOperands], [Area.AlgebraicExpression]);
        expect(result.assessments.map(item => item.facet).sort())
            .toEqual(['numberKind', 'operandCount']);
        const forbidden = evaluator.evaluate([Area.Addition, Scope.NumbersWithoutZero], [Area.EquationSolving]);
        expect(forbidden.context.status).toBe('outside_policy_scope');
        expect(forbidden.conflicts).toEqual([expect.objectContaining({ruleId: 'LD-ALGEBRA-POLARITY-01', facet: 'zero'})]);
        const range = evaluator.evaluate([Area.Addition, Scope.NumbersSmaller100], [Area.AlgebraicExpression]);
        expect(range.context.status).toBe('eligible');
        expect(range.conflicts).toEqual([expect.objectContaining({ruleId: 'LD-ALGEBRA-RANGE-01', facet: 'range'})]);
    });

    it.each([Area.AlgebraicModeling, Area.EquationSolving])('rejects range claims outside completeness scope for %s', area => {
        const result = evaluator.evaluate([Area.Addition, Scope.IntegerNumbers, Scope.NumbersLarger10,
            Scope.NumbersSmaller100], [area]);
        expect(result.context.status).toBe('outside_policy_scope');
        expect(result.assessments).toEqual([]);
        expect(result.conflicts).toEqual([{
            ruleId: 'LD-ALGEBRA-RANGE-01', facet: 'range', labels: [Scope.NumbersLarger10, Scope.NumbersSmaller100].sort(),
            reason: 'This annotation family is excluded in the resolved Area context.'
        }]);
    });

    it('preserves exponent scopes while rejecting the separate range family', () => {
        const labels = [Area.AlgebraicExpression, Scope.PositiveExponent, Scope.NegativeExponent];
        expect(evaluator.evaluate(labels).conflicts).toEqual([]);
        expect(evaluator.evaluate([...labels, Scope.NumbersLargerZero]).conflicts).toEqual([
            expect.objectContaining({ruleId: 'LD-ALGEBRA-RANGE-01', facet: 'range', labels: [Scope.NumbersLargerZero]})
        ]);
    });

    it('keeps the range exclusion separate from the existing polarity contract', () => {
        const value = graph();
        (value as any).exclusions = value.exclusions!.filter(rule => rule.id !== 'LD-ALGEBRA-RANGE-01');
        const withoutRangeExclusion = createLabelDependencyEvaluator(value);
        const result = withoutRangeExclusion.evaluate([Area.AlgebraicExpression, Area.Addition, Scope.IntegerNumbers,
            Scope.NumbersSmaller100, Scope.NumbersWithoutZero]);
        expect(result.assessments.find(item => item.facet === 'range')?.status).toBe('satisfied');
        expect(result.assessments.some(item => item.facet === 'sign' || item.facet === 'zero')).toBe(false);
        expect(result.conflicts).toEqual([expect.objectContaining({ruleId: 'LD-ALGEBRA-POLARITY-01', facet: 'zero'})]);
        expect(withoutRangeExclusion.policyHash).not.toBe(evaluator.policyHash);
    });

    it('normalizes exclusion facet and ignored-branch order without changing policy identity', () => {
        const value = graph();
        (value as any).exclusions[0].facets.reverse();
        (value as any).exclusions[0].when.any.reverse();
        expect(createLabelDependencyEvaluator(value).policyHash).toBe(evaluator.policyHash);
    });

    it('binds exclusion removal to policy identity and restores the excluded assessments', () => {
        const value = graph();
        (value as any).exclusions = [];
        const withoutExclusions = createLabelDependencyEvaluator(value);
        expect(withoutExclusions.policyHash).not.toBe(evaluator.policyHash);
        expect(withoutExclusions.evaluate([Area.AlgebraicExpression, Area.Addition, Scope.IntegerNumbers])
            .assessments.some(item => item.facet === 'zero')).toBe(true);
    });
});

describe('conditional notation dependencies', () => {
    const baseAssessments = (labels: readonly string[], areas?: readonly string[]) =>
        evaluator.evaluate(labels, areas).assessments.filter(item => item.facet === 'base');

    it.each([
        ['unspecified representation', []],
        ['object quantities', [Scope.PhysicalNumbers]],
        ['visual quantities', [Scope.VisualNumbers]],
        ['spatial quantities', [Scope.SpatialNumbers]],
        ['generic representation', [Scope.NumberRepresentation]],
        ['generic numerals', [Scope.Numerals]],
        ['Arabic digit repertoire', [Scope.ArabicNumerals]],
        ['Roman numerals', [Scope.RomanNumerals]],
        ['generic abacus', [Scope.Abacus]],
        ['analog clock', [Scope.AnalogClock]],
        ['mixed objects and Arabic digits', [Scope.PhysicalNumbers, Scope.ArabicNumerals]],
        ['mixed visual and Roman numerals', [Scope.VisualNumbers, Scope.RomanNumerals]]
    ])('does not infer positional or representation completeness for %s', (_name, representation) => {
        const labels = [Area.NumericOrder, Scope.IntegerNumbers, Scope.NumbersWithoutNegatives,
            Scope.NumbersWithoutZero, ...representation];
        const original = [...labels];
        const result = evaluator.evaluate(labels);
        expect(result.errors).toEqual([]);
        expect(result.assessments.map(item => item.facet).sort())
            .toEqual(['numberKind', 'range', 'sign', 'zero']);
        expect(result.assessments.filter(item => item.facet !== 'range').every(item => item.status === 'satisfied')).toBe(true);
        expect(result.triggers.find(item => item.ruleId === 'LD-POSITIONAL-01')?.status).toBe('absent');
        expect(labels).toEqual(original);
    });

    it.each([Scope.RodNumerals, Scope.BaseTenBlocks, Scope.ScientificExponentNotation])(
        'requires a base from positional representation %s even without numeric-kind annotations', representation => {
            const labels = [Area.NumericOrder, representation];
            const original = [...labels];
            expect(baseAssessments(labels)).toEqual([{
                ruleId: 'LD-POSITIONAL-01', facet: 'base', status: 'missing', labels: [],
                reason: 'No label from the required annotation family is present.'
            }]);
            expect(baseAssessments([...labels, Scope.Base10]))
                .toEqual([expect.objectContaining({status: 'satisfied', labels: [Scope.Base10]})]);
            expect(labels).toEqual(original);
        });

    it.each([Area.PlaceValue, Area.DecimalNotation])('requires a base for the explicit %s Area', area => {
        const result = evaluator.evaluate([area]);
        expect(result.context.status).toBe('eligible');
        expect(result.triggers.find(item => item.ruleId === 'LD-POSITIONAL-01'))
            .toEqual({ruleId: 'LD-POSITIONAL-01', status: 'present', labels: [area]});
        expect(result.assessments.filter(item => item.facet === 'base'))
            .toEqual([expect.objectContaining({facet: 'base', status: 'missing'})]);
        expect(baseAssessments([Area.NumericOrder], [area]))
            .toEqual([expect.objectContaining({ruleId: 'LD-POSITIONAL-01', status: 'missing'})]);
    });

    it('retains positional evidence in mixed representations without adding a numeral label or choosing a base', () => {
        const labels = [Area.PlaceValue, Scope.PhysicalNumbers, Scope.ArabicNumerals];
        const original = [...labels];
        expect(baseAssessments(labels)).toEqual([expect.objectContaining({status: 'missing'})]);
        expect(baseAssessments(labels.filter(label => label !== Scope.ArabicNumerals)))
            .toEqual([expect.objectContaining({status: 'missing'})]);
        expect(baseAssessments([...labels, Scope.Base2]))
            .toEqual([expect.objectContaining({status: 'satisfied', labels: [Scope.Base2]})]);
        expect(evaluator.evaluate(labels).assessments.some(item => item.facet === 'numeralSystem')).toBe(false);
        expect(labels).toEqual(original);
    });

    it.each([Scope.DecimalNumbers, Scope.TenthDecimals, Scope.HundredthDecimals, Scope.ThousandthDecimals])(
        'retains the independent decimal base obligation for %s without a numeral declaration', decimal => {
            expect(baseAssessments([Area.NumericOrder, decimal]))
                .toEqual([expect.objectContaining({ruleId: 'LD-DECIMAL-01', status: 'missing'})]);
        });

    it('emits one positional obligation for multiple witnesses and retains the separate decimal rule', () => {
        const labels = [Area.PlaceValue, Area.DecimalNotation, Scope.BaseTenBlocks, Scope.RodNumerals,
            Scope.ScientificExponentNotation, Scope.DecimalNumbers];
        expect(baseAssessments(labels).map(item => item.ruleId)).toEqual(['LD-DECIMAL-01', 'LD-POSITIONAL-01']);
        expect(baseAssessments([...labels, Scope.Base10]).every(item => item.status === 'satisfied')).toBe(true);
        expect(baseAssessments([...labels, Area.EquationSolving])).toEqual([]);
        expect(baseAssessments(labels, [Area.AlgebraicModeling])).toEqual([]);
    });

    it('binds the narrowed rule and each positional selector into policy identity', () => {
        const old = graph();
        (old as any).rules = old.rules.filter(rule => rule.id !== 'LD-POSITIONAL-01');
        delete (old as any).facets.positionalRepresentation;
        (old as any).rules.find((rule: {id: string}) => rule.id === 'LD-NUM-01').assess =
            ['numberKind', 'numeralSystem', 'base', 'range', 'sign', 'zero'];
        expect(createLabelDependencyEvaluator(old).policyHash).not.toBe(evaluator.policyHash);
        const changed = graph();
        (changed as any).facets.positionalRepresentation.labels = [Scope.RodNumerals];
        expect(createLabelDependencyEvaluator(changed).policyHash).not.toBe(evaluator.policyHash);
    });
});

describe('integer-only operand-digit qualification', () => {
    const digitAssessment = (labels: readonly string[], areas?: readonly string[]) =>
        evaluator.evaluate(labels, areas).assessments.find(item => item.facet === 'operandDigits');

    it.each([Area.Addition, Area.Subtraction, Area.Multiplication, Area.Division, Area.AdditionStandardAlgorithm])(
        'requires a width value for integer arithmetic in %s', area => {
            expect(digitAssessment([area, Scope.IntegerNumbers, Scope.TwoOperands]))
                .toMatchObject({ruleId: 'LD-OPERANDS-02', status: 'missing', labels: []});
        });

    it.each([
        ['fraction', [Scope.FractionNumbers]],
        ['fraction specialization', [Scope.ProperFractions]],
        ['decimal', [Scope.DecimalNumbers]],
        ['decimal precision', [Scope.HundredthDecimals]],
        ['mixed integer/fraction', [Scope.IntegerNumbers, Scope.FractionNumbers]],
        ['mixed integer/decimal/fraction', [Scope.IntegerNumbers, Scope.DecimalNumbers, Scope.FractionNumbers]],
        ['mixed integer/decimal/rational', [Scope.IntegerNumbers, Scope.DecimalNumbers, Scope.RationalNumbers]],
        ['mixed integer/decimal/real', [Scope.IntegerNumbers, Scope.DecimalNumbers, Scope.RealNumbers]],
        ['mixed integer/decimal/irrational', [Scope.IntegerNumbers, Scope.DecimalNumbers, Scope.IrrationalNumbers]],
        ['mixed integer/decimal/complex', [Scope.IntegerNumbers, Scope.DecimalNumbers, Scope.ComplexNumbers]],
        ['missing number kind', []]
    ])('does not infer integer-only content for %s annotations', (_name, kinds) => {
        const labels = [Area.Addition, ...kinds, Scope.TwoOperands];
        const original = [...labels];
        const result = evaluator.evaluate(labels);
        expect(result.context.status).toBe('eligible');
        expect(result.triggers.find(item => item.ruleId === 'LD-OPERANDS-02')!.status).toBe('absent');
        expect(result.assessments.some(item => item.facet === 'operandDigits')).toBe(false);
        expect(result.assessments.find(item => item.facet === 'operandCount')!.status).toBe('satisfied');
        expect(labels).toEqual(original);
    });

    it.each([Scope.DecimalNumbers, Scope.TenthDecimals, Scope.HundredthDecimals, Scope.ThousandthDecimals])(
        'preserves integer width obligations alongside representation %s', representation => {
            const labels = [Area.Addition, Scope.IntegerNumbers, representation, Scope.TwoOperands];
            const original = [...labels];
            const result = evaluator.evaluate(labels);
            expect(result.assessments.find(item => item.facet === 'operandDigits'))
                .toMatchObject({ruleId: 'LD-OPERANDS-02', status: 'missing', labels: []});
            expect(result.assessments.find(item => item.facet === 'numberKind')?.labels)
                .toEqual([Scope.IntegerNumbers, representation].sort());
            expect(result.assessments.find(item => item.ruleId === 'LD-DECIMAL-01'))
                .toMatchObject({facet: 'base', status: 'missing'});
            expect(result.triggers.find(item => item.ruleId === 'LD-OPERANDS-02')?.labels).not.toContain(representation);
            expect(digitAssessment([...labels, Scope.TwoDigitSmallestOperand]))
                .toMatchObject({status: 'satisfied', labels: [Scope.TwoDigitSmallestOperand]});
            expect(digitAssessment([Area.EquationSolving, ...labels])).toBeUndefined();
            expect(labels).toEqual(original);
        });

    it('leaves an unconfigured family qualifier strict about every selected member', () => {
        const value = graph();
        const when = (value.rules.find(item => item.id === 'LD-OPERANDS-02')! as any).when;
        for (const child of triggerLeaves(when)) if ('familyWithin' in child) delete child.familyWithin.ignore;
        const strict = createLabelDependencyEvaluator(value);
        expect(strict.evaluate([Area.Addition, Scope.IntegerNumbers, Scope.DecimalNumbers, Scope.TwoOperands])
            .assessments.some(item => item.facet === 'operandDigits')).toBe(false);
        expect(strict.policyHash).not.toBe(evaluator.policyHash);
    });

    describe('ignored-root normalization and qualification', () => {
        let original: ReturnType<typeof createLabelDependencyEvaluator>;
        const labels = [Area.Addition, Scope.IntegerNumbers, Scope.DecimalNumbers, Scope.TwoOperands];
        const withIgnoredRoots = (ignore: readonly Scope[]) => {
            const value = graph();
            const when = (value.rules.find(item => item.id === 'LD-OPERANDS-02')! as any).when;
            for (const child of triggerLeaves(when)) if ('familyWithin' in child) child.familyWithin.ignore = [...ignore];
            return value;
        };

        beforeAll(() => {
            original = createLabelDependencyEvaluator(withIgnoredRoots([Scope.DecimalNumbers, Scope.Base10]));
        });

        it.each([
            {name: 'reordered and duplicated roots', ignore: [Scope.Base10, Scope.DecimalNumbers, Scope.DecimalNumbers], equivalent: true},
            {name: 'an empty qualifying family', ignore: [Scope.IntegerNumbers, Scope.DecimalNumbers], equivalent: false}
        ])('preserves the expected identity and qualification for $name', ({ignore, equivalent}) => {
            const custom = createLabelDependencyEvaluator(withIgnoredRoots(ignore));
            if (equivalent) {
                expect(custom.policyHash).toBe(original.policyHash);
                expect(custom.evaluate(labels)).toEqual(original.evaluate(labels));
            } else {
                expect(custom.evaluate(labels).assessments.some(item => item.facet === 'operandDigits')).toBe(false);
                expect(custom.policyHash).not.toBe(original.policyHash);
            }
        });
    });

    it('does not let integer-branch Area ancestry require digits for decimal algorithms', () => {
        expect(digitAssessment([Area.AdditionStandardAlgorithm, Scope.DecimalNumbers, Scope.TwoOperands])).toBeUndefined();
    });

    it('requires an arithmetic Area and an operand annotation without narrowing the global allowlist', () => {
        const result = evaluator.evaluate([Area.NumericOrder, Scope.IntegerNumbers, Scope.TwoOperands]);
        expect(result.context.status).toBe('eligible');
        expect(result.assessments.some(item => item.facet === 'operandDigits')).toBe(false);
        expect(result.assessments.find(item => item.facet === 'operandCount')!.status).toBe('satisfied');
        expect(digitAssessment([Area.Addition, Scope.IntegerNumbers])).toBeUndefined();
        expect(digitAssessment([Area.AlgebraicExpression, Area.Addition, Scope.IntegerNumbers, Scope.TwoOperands]))
            .toBeUndefined();
        expect(digitAssessment([Area.EquationSolving, Area.Addition, Scope.IntegerNumbers, Scope.TwoOperands])).toBeUndefined();
    });

    it('uses resolved arithmetic Areas for qualification without manufacturing annotation claims', () => {
        const labels = [Area.Equation, Scope.IntegerNumbers, Scope.TwoOperands];
        const original = [...labels];
        expect(digitAssessment(labels)).toBeUndefined();
        const result = evaluator.evaluate(labels, [Area.Addition]);
        expect(result.triggers.find(item => item.ruleId === 'LD-OPERANDS-02'))
            .toMatchObject({status: 'present', labels: expect.arrayContaining([Area.Addition, Scope.IntegerNumbers, Scope.TwoOperands])});
        expect(result.assessments.find(item => item.facet === 'operandDigits')).toMatchObject({status: 'missing', labels: []});
        expect(labels).toEqual(original);
    });

    it.each([Scope.LargestOperandDigitCount, Scope.SmallestOperandDigitCount, Scope.DividendDigitCount, Scope.DivisorDigitCount])(
        'rejects organizational role group %s as an ineligible annotation', group => {
            const result = evaluator.evaluate([Area.Addition, Scope.IntegerNumbers, Scope.TwoOperands, group]);
            expect(result.context.status).toBe('invalid_context');
            expect(result.errors).toEqual([`Ineligible descriptor '${group}'.`]);
            expect(result.assessments).toEqual([]);
        });

    it.each([Scope.SingleDigitSmallestOperand, Scope.TwoDigitLargestOperand, Scope.ThreeDigitDividend, Scope.TwoDigitDivisor])(
        'accepts concrete width descriptor %s through its declared specialization family', width => {
            expect(digitAssessment([Area.Addition, Scope.IntegerNumbers, Scope.TwoOperands, width]))
                .toMatchObject({status: 'satisfied', labels: [width]});
        });

    it('retains optional integer-role widths in noninteger tasks and their operand-count requirement', () => {
        const labels = [Area.Division, Scope.FractionNumbers, Scope.SingleDigitDivisor];
        const original = [...labels];
        const result = evaluator.evaluate(labels);
        expect(result.assessments.some(item => item.facet === 'operandDigits')).toBe(false);
        expect(result.assessments.find(item => item.facet === 'operandCount'))
            .toMatchObject({ruleId: 'LD-OPERANDS-01', status: 'missing'});
        expect(result.conflicts).toEqual([]);
        expect(labels).toEqual(original);
    });

    it('normalizes conjunction order and binds qualifier semantics to the policy identity', () => {
        const value = graph();
        const rule = value.rules.find(item => item.id === 'LD-OPERANDS-02')!;
        const when = (rule as any).when;
        reverseTrigger(when);
        const reordered = createLabelDependencyEvaluator(value);
        expect(reordered.policyHash).toBe(evaluator.policyHash);
        const labels = [Area.Addition, Scope.IntegerNumbers, Scope.TwoOperands];
        expect(reordered.evaluate(labels)).toEqual(evaluator.evaluate(labels));
        for (const child of triggerLeaves(when)) if ('familyWithin' in child) child.familyWithin.root = Scope.FractionNumbers;
        expect(createLabelDependencyEvaluator(value).policyHash).not.toBe(evaluator.policyHash);
    });
});

describe('graph integrity', () => {
    it('accepts organizational roots only as selectors and validates the authored graph', () => {
        expect(() => validateLabelDependencyGraph(labelDependencies)).not.toThrow();
    });

    it.each([
        ['version', (value: any) => {value.version = 2;}],
        ['unknown graph fields', (value: any) => {value.other = true;}],
        ['missing context', (value: any) => {delete value.context;}],
        ['empty roots', (value: any) => {value.context.allAreasWithin = [];}],
        ['empty witness roots', (value: any) => {value.context.anyAreasWithin = [];}],
        ['null witness roots', (value: any) => {value.context.anyAreasWithin = null;}],
        ['non-array witness roots', (value: any) => {value.context.anyAreasWithin = Area.Arithmetic;}],
        ['unknown witness root', (value: any) => {value.context.anyAreasWithin = ['unknown'];}],
        ['non-Area witness root', (value: any) => {value.context.anyAreasWithin = [Scope.NumericSpace];}],
        ['requireArea false', (value: any) => {value.context.requireArea = false;}],
        ['unknown context fields', (value: any) => {value.context.primary = true;}],
        ['unknown roots', (value: any) => {value.context.allAreasWithin = ['unknown'];}],
        ['non-Area roots', (value: any) => {value.context.allAreasWithin = [Scope.NumericSpace];}],
        ['empty facets', (value: any) => {value.facets = {};}],
        ['invalid facet name', (value: any) => {value.facets[''] = {root: Scope.NumericRange};}],
        ['invalid facet object', (value: any) => {value.facets.range = null;}],
        ['unknown facet fields', (value: any) => {value.facets.range.value = 10;}],
        ['both selectors', (value: any) => {value.facets.range.labels = [Scope.NumbersSmaller10];}],
        ['missing selectors', (value: any) => {value.facets.range = {};}],
        ['invalid checks', (value: any) => {value.facets.range.check = 'strongest-bound';}],
        ['empty descriptor', (value: any) => {value.facets.range.root = '';}],
        ['unknown descriptor', (value: any) => {value.facets.range.root = 'unknown';}],
        ['empty labels', (value: any) => {value.facets.range = {labels: []};}],
        ['ineligible labels', (value: any) => {value.facets.range = {labels: [Scope.NumericAbstraction]};}],
        ['invalid rules', (value: any) => {value.rules = null;}],
        ['empty rule id', (value: any) => {value.rules[0].id = '';}],
        ['duplicate rule ids', (value: any) => {value.rules.push(value.rules[0]);}],
        ['unknown rule fields', (value: any) => {value.rules[0].predicate = true;}],
        ['empty assessments', (value: any) => {value.rules[0].assess = [];}],
        ['unknown assessment', (value: any) => {value.rules[0].assess = ['unknown'];}],
        ['null trigger', (value: any) => {value.rules[0].when = null;}],
        ['multiple selectors', (value: any) => {value.rules[0].when = {family: 'numeric', evidence: 'numericTask'};}],
        ['unknown family', (value: any) => {value.rules[0].when = {family: 'unknown'};}],
        ['removed evidence selector', (value: any) => {value.rules[0].when = {evidence: 'unknown'};}],
        ['unknown selector', (value: any) => {value.rules[0].when = {other: []};}],
        ['empty any', (value: any) => {value.rules[0].when = {any: []};}],
        ['invalid any', (value: any) => {value.rules[0].when = {any: null};}],
        ['empty all', (value: any) => {value.rules[0].when = {all: []};}],
        ['invalid all', (value: any) => {value.rules[0].when = {all: null};}],
        ['unknown Area qualifier', (value: any) => {value.rules[0].when = {areaWithin: 'unknown'};}],
        ['non-Area qualifier', (value: any) => {value.rules[0].when = {areaWithin: Scope.IntegerNumbers};}],
        ['empty Area qualifier', (value: any) => {value.rules[0].when = {areaWithin: ''};}],
        ['null Area selector', (value: any) => {value.rules[0].when = {areaWithin: null};}],
        ['missing Area selector root', (value: any) => {value.rules[0].when = {areaWithin: {}};}],
        ['unknown Area selector field', (value: any) => {value.rules[0].when = {areaWithin: {root: Area.Algebra, other: true}};}],
        ['empty ignored Areas', (value: any) => {value.rules[0].when = {areaWithin: {root: Area.Algebra, ignore: []}};}],
        ['non-array ignored Areas', (value: any) => {value.rules[0].when = {areaWithin: {root: Area.Algebra, ignore: null}};}],
        ['non-Area ignored root', (value: any) => {value.rules[0].when = {areaWithin: {root: Area.Algebra, ignore: [Scope.IntegerNumbers]}};}],
        ['invalid family qualifier', (value: any) => {value.rules[0].when = {familyWithin: null};}],
        ['unknown family qualifier fields', (value: any) => {
            value.rules[0].when = {familyWithin: {family: 'numberKind', root: Scope.IntegerNumbers, other: true}};
        }],
        ['unknown qualified family', (value: any) => {
            value.rules[0].when = {familyWithin: {family: 'unknown', root: Scope.IntegerNumbers}};
        }],
        ['missing qualified family', (value: any) => {value.rules[0].when = {familyWithin: {root: Scope.IntegerNumbers}};}],
        ['unknown family qualifier root', (value: any) => {value.rules[0].when = {familyWithin: {family: 'numberKind', root: 'unknown'}};}],
        ['missing family qualifier root', (value: any) => {value.rules[0].when = {familyWithin: {family: 'numberKind'}};}],
        ['cyclic expression', (value: any) => {const loop: any = {any: []}; loop.any.push(loop); value.rules[0].when = loop;}],
        ['cyclic conjunction', (value: any) => {const loop: any = {all: []}; loop.all.push(loop); value.rules[0].when = loop;}],
        ['invalid conflicts', (value: any) => {value.conflicts = null;}],
        ['null conflict', (value: any) => {value.conflicts = [null];}],
        ['empty conflict id', (value: any) => {value.conflicts[0].id = '';}],
        ['duplicate conflict id', (value: any) => {value.conflicts[0].id = value.rules[0].id;}],
        ['unknown conflict fields', (value: any) => {value.conflicts[0].other = true;}],
        ['unknown conflict facet', (value: any) => {value.conflicts[0].facet = 'unknown';}],
        ['empty conflict facet', (value: any) => {value.conflicts[0].facet = '';}],
        ['invalid conflict choices', (value: any) => {value.conflicts[0].labels = null;}],
        ['single conflict choice', (value: any) => {value.conflicts[0].labels = [Scope.NumbersWithZero];}],
        ['duplicate conflict choices', (value: any) => {value.conflicts[0].labels = [Scope.NumbersWithZero, Scope.NumbersWithZero];}],
        ['unknown conflict descriptor', (value: any) => {value.conflicts[0].labels[0] = 'unknown';}],
        ['ineligible conflict descriptor', (value: any) => {value.conflicts[0].labels[0] = Scope.NumericAbstraction;}],
        ['conflict outside root family', (value: any) => {value.conflicts[0].labels[0] = Scope.Base10;}],
        ['conflict outside explicit family', (value: any) => {value.conflicts[0].facet = 'fractionMagnitude';}],
        ['invalid exclusions', (value: any) => {value.exclusions = null;}],
        ['null exclusion', (value: any) => {value.exclusions = [null];}],
        ['empty exclusion ID', (value: any) => {value.exclusions[0].id = '';}],
        ['duplicate exclusion ID', (value: any) => {value.exclusions[0].id = value.rules[0].id;}],
        ['unknown exclusion fields', (value: any) => {value.exclusions[0].other = true;}],
        ['invalid exclusion trigger', (value: any) => {value.exclusions[0].when = null;}],
        ['empty exclusion facets', (value: any) => {value.exclusions[0].facets = [];}],
        ['non-array exclusion facets', (value: any) => {value.exclusions[0].facets = null;}],
        ['unknown exclusion facet', (value: any) => {value.exclusions[0].facets = ['unknown'];}]
    ])('rejects %s', (_name, mutate) => {
        const value = graph();
        mutate(value);
        expect(() => createLabelDependencyEvaluator(value)).toThrow('Label dependency graph:');
    });

    it.each([
        {name: 'null', ignore: null}, {name: 'non-array', ignore: Scope.DecimalNumbers},
        {name: 'empty', ignore: []}, {name: 'unknown root', ignore: ['unknown']},
        {name: 'empty root', ignore: ['']}, {name: 'invalid root', ignore: [7]}
    ])('rejects $name ignored roots', ({ignore}) => {
        const value = graph();
        (value as any).rules[0].when = {familyWithin: {family: 'numberKind', root: Scope.IntegerNumbers, ignore}};
        expect(() => createLabelDependencyEvaluator(value)).toThrow('Label dependency graph:');
    });
});

describe('ontology-bound evaluation identity', () => {
    const iri = (name: string) => `https://fixture.example/${name}`;
    const statement = (subject: string, predicate: string, object: string): OntologyStatement =>
        ({subject, predicate, object, source: 'fixture.ttl', sourceKind: 'descriptors'});
    const fixture = () => [
        ...bundledContext.statements.filter(item => item.sourceKind === 'schema'),
        ...['root', 'outside', 'allowed', 'mixed'].map(name => statement(iri(name),
            'http://www.w3.org/1999/02/22-rdf-syntax-ns#type', 'http://edugraph.io/edu#Area')),
        statement(iri('allowed'), RELATION_IRIS.partOf, iri('root')),
        statement(iri('mixed'), RELATION_IRIS.partOf, iri('root')),
        statement(iri('mixed'), RELATION_IRIS.partOf, iri('outside'))
    ];
    const fixtureGraph: LabelDependencyGraph = {version: 1,
        context: {allAreasWithin: [iri('root')], requireArea: true},
        facets: {candidate: {labels: [iri('allowed'), iri('mixed')]}},
        rules: [{id: 'fixture', when: {family: 'candidate'}, assess: ['candidate']}]};

    it('accepts a permitted ancestry path alongside another path without creating an exclusion', () => {
        const custom = createLabelDependencyEvaluator(fixtureGraph, createOntologyContext(fixture()));
        expect(custom.evaluate([iri('mixed')]).context.status).toBe('eligible');
    });

    it('changes identity when absent candidate semantics or the context gate changes', () => {
        const base = fixture();
        const before = createLabelDependencyEvaluator(fixtureGraph, createOntologyContext(base));
        const after = createLabelDependencyEvaluator(fixtureGraph, createOntologyContext([...base,
            {...statement(iri('mixed'), 'http://www.w3.org/2000/01/rdf-schema#isDefinedBy', 'A newly clarified candidate.'),
                objectKind: 'Literal'}
        ]));
        expect(after.policyHash).not.toBe(before.policyHash);
        const clarified = createLabelDependencyEvaluator(fixtureGraph, createOntologyContext([...base,
            {...statement(iri('mixed'), 'http://www.w3.org/2000/01/rdf-schema#comment', 'Supporting evidence boundary.'),
                objectKind: 'Literal'}
        ]));
        expect(clarified.policyHash).not.toBe(before.policyHash);
        const changed = createLabelDependencyEvaluator({...fixtureGraph,
            context: {allAreasWithin: [iri('outside')], requireArea: true}}, createOntologyContext(base));
        expect(changed.policyHash).not.toBe(before.policyHash);
        expect(changed.evaluate([iri('allowed')]).context.status).toBe('outside_policy_scope');
    });

    it('binds a family qualifier root and follows its structural descendants', () => {
        const kindRoot = iri('kindRoot'), kindLeaf = iri('kindLeaf');
        const base = [...fixture(),
            ...[kindRoot, kindLeaf].map(label => statement(label,
                'http://www.w3.org/1999/02/22-rdf-syntax-ns#type', 'http://edugraph.io/edu#Scope')),
            statement(kindLeaf, RELATION_IRIS.partOf, kindRoot)];
        const qualified: LabelDependencyGraph = {...fixtureGraph,
            facets: {...fixtureGraph.facets, kind: {labels: [kindLeaf]}},
            rules: [{id: 'qualified', when: {all: [
                {areaWithin: iri('root')}, {familyWithin: {family: 'kind', root: kindRoot}}
            ]}, assess: ['candidate']}]};
        const before = createLabelDependencyEvaluator(qualified, createOntologyContext(base));
        expect(before.evaluate([iri('allowed'), kindLeaf]).triggers)
            .toEqual([{ruleId: 'qualified', status: 'present', labels: [iri('allowed'), kindLeaf].sort()}]);
        const after = createLabelDependencyEvaluator(qualified, createOntologyContext([...base,
            {...statement(kindRoot, 'http://www.w3.org/2000/01/rdf-schema#isDefinedBy', 'Clarified qualifying family.'),
                objectKind: 'Literal'}]));
        expect(after.policyHash).not.toBe(before.policyHash);
        expect(after.evaluate([iri('allowed'), kindLeaf])).toEqual(before.evaluate([iri('allowed'), kindLeaf]));
    });

    it('binds ignored roots to policy identity and follows their structural descendants', () => {
        const kind = iri('kind'), ignored = iri('ignored'), representation = iri('representation');
        const base = [...fixture(), ...[kind, ignored, representation].map(label => statement(label,
            'http://www.w3.org/1999/02/22-rdf-syntax-ns#type', 'http://edugraph.io/edu#Scope'))];
        const qualified: LabelDependencyGraph = {...fixtureGraph,
            facets: {...fixtureGraph.facets, kind: {labels: [kind, representation]}},
            rules: [{id: 'qualified', when: {familyWithin: {family: 'kind', root: kind, ignore: [ignored]}},
                assess: ['candidate']}]};
        const before = createLabelDependencyEvaluator(qualified, createOntologyContext(base));
        const linked = [...base, statement(representation, RELATION_IRIS.partOf, ignored)];
        const after = createLabelDependencyEvaluator(qualified, createOntologyContext(linked));
        const labels = [iri('allowed'), kind, representation];
        expect(before.evaluate(labels).triggers[0].status).toBe('absent');
        expect(after.evaluate(labels).triggers[0]).toEqual({ruleId: 'qualified', status: 'present', labels: [kind]});
        expect(after.policyHash).not.toBe(before.policyHash);
        expect(after.evaluate([iri('allowed'), representation]).triggers[0])
            .toEqual({ruleId: 'qualified', status: 'absent', labels: []});
        const clarified = createLabelDependencyEvaluator(qualified, createOntologyContext([...linked,
            {...statement(ignored, 'http://www.w3.org/2000/01/rdf-schema#comment', 'Clarified ignored branch.'), objectKind: 'Literal'}]));
        expect(clarified.policyHash).not.toBe(after.policyHash);
        expect(clarified.evaluate(labels)).toEqual(after.evaluate(labels));
    });

    it('binds per-Area exclusions and catches future eligible family members', () => {
        const kind = iri('kind'), claim = iri('claim');
        const base = [...fixture(), ...[kind, claim].map(label => statement(label,
            'http://www.w3.org/1999/02/22-rdf-syntax-ns#type', 'http://edugraph.io/edu#Scope')),
            statement(claim, RELATION_IRIS.partOf, kind)];
        const policy: LabelDependencyGraph = {...fixtureGraph,
            facets: {candidate: {root: kind}}, rules: [],
            exclusions: [{id: 'exclude', when: {areaWithin: {root: iri('root'), ignore: [iri('outside')]}},
                facets: ['candidate']}]};
        const before = createLabelDependencyEvaluator(policy, createOntologyContext(base));
        expect(before.evaluate([iri('allowed'), claim]).conflicts).toEqual([
            expect.objectContaining({ruleId: 'exclude', facet: 'candidate', labels: [claim]})
        ]);
        expect(before.evaluate([iri('mixed'), claim]).conflicts).toEqual([]);
        expect(before.evaluate([iri('allowed'), iri('mixed'), claim]).conflicts).toHaveLength(1);
        const changed = createLabelDependencyEvaluator(policy, createOntologyContext([...base,
            {...statement(iri('outside'), 'http://www.w3.org/2000/01/rdf-schema#comment', 'Clarified ignored Area.'), objectKind: 'Literal'}]));
        expect(changed.policyHash).not.toBe(before.policyHash);
        expect(changed.evaluate([iri('allowed'), claim])).toEqual(before.evaluate([iri('allowed'), claim]));
    });
});
