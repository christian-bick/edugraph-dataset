import {requireTargetLabels, rejectTargetLabels} from './compatibility.ts';
import {describe, expect, it, vi} from 'vitest';
import {Area, Ability, Scope, bundledContext} from 'edugraph-ts/generated';
import {createOntologyContext, RELATION_IRIS, type OntologyStatement} from 'edugraph-ts/core';
import {createLabelContractIndex, validateModuleLabelContract,
    validateTargetLabelContract, assertResolvedTargetCoverage, validateInferredLabelDeclarations} from './label-contracts.ts';
import {withLabelChoices} from '../types/schema.ts';

const iri = (name: string) => `https://fixture.example/${name}`;
const fact = (subject: string, predicate: string, object: string): OntologyStatement =>
    ({subject, predicate, object, source: 'fixture.ttl', sourceKind: 'descriptors'});
const descriptors = (names: string[]) => [
    ...bundledContext.statements.filter(statement => statement.sourceKind === 'schema'),
    ...names.map(name => fact(iri(name), 'http://www.w3.org/1999/02/22-rdf-syntax-ns#type', 'http://edugraph.io/edu#Area'))
];

describe('label contracts', () => {
    it.each([Scope.SmallestOperandDigitCount, Scope.LargestOperandDigitCount,
        Scope.DividendDigitCount, Scope.DivisorDigitCount])('rejects adopted organizer %s in every annotation entry point', group => {
        expect(validateModuleLabelContract({generalLabels: [group]}, 'module'))
            .toEqual([`SPEC-3 module.generalLabels: '${group}' has constituent children and is ineligible.`]);
        expect(validateInferredLabelDeclarations([{produces: [group], infer: () => [group]}], 'module'))
            .toEqual([`SPEC-3 module.inferredLabels[0].produces: '${group}' has constituent children and is ineligible.`]);
        expect(validateTargetLabelContract([Area.Addition, Ability.ProcedureExecution, group], 'target'))
            .toEqual([`SPEC-3 target: '${group}' has constituent children and is ineligible.`]);
        expect(() => assertResolvedTargetCoverage([Area.Addition, group], [], 'sample'))
            .toThrow(`SPEC-3 sample.annotations: '${group}' has constituent children and is ineligible.`);
    });

    it('accepts restored arithmetic evaluation eligibility and iterated-operation substitution', () => {
        expect(validateModuleLabelContract({generalLabels: [Area.ArithmeticEvaluation]}, 'module')).toEqual([]);
        expect(validateInferredLabelDeclarations([{produces: [Area.ArithmeticEvaluation],
            infer: () => [Area.ArithmeticEvaluation]}], 'module')).toEqual([]);
        expect(validateTargetLabelContract([Area.ArithmeticEvaluation, Ability.ProcedureExecution], 'target')).toEqual([]);
        expect(() => assertResolvedTargetCoverage([Area.IteratedOperation, Ability.ProcedureExecution],
            [Area.ArithmeticEvaluation, Ability.ProcedureExecution], 'sample')).not.toThrow();
    });

    it('rejects unknown and mixed/constituent parents, while allowing specialization families', () => {
        const index = createLabelContractIndex(createOntologyContext([
            ...descriptors(['parent', 'child', 'family', 'special', 'mixed']),
            fact(iri('child'), RELATION_IRIS.partOf, iri('parent')),
            fact(iri('special'), RELATION_IRIS.specializes, iri('family')),
            fact(iri('child'), RELATION_IRIS.partOf, iri('mixed')),
            fact(iri('special'), RELATION_IRIS.specializes, iri('mixed'))
        ]));
        expect(index.validate(['family', 'special', 'child'].map(iri), 'fixture')).toEqual([]);
        expect(index.validate(['parent', 'mixed', 'unknown'].map(iri), 'fixture')).toEqual([
            `SPEC-3 fixture: '${iri('parent')}' has constituent children and is ineligible.`,
            `SPEC-3 fixture: '${iri('mixed')}' has constituent children and is ineligible.`,
            `SPEC-3 fixture: unknown descriptor '${iri('unknown')}'.`
        ]);
    });

    it('checks every declaration field and explicit fallback even in an unmatched module', () => {
        const errors = validateModuleLabelContract({generalLabels: ['bad-general'],
            compatibility: [requireTargetLabels('required', ['bad-required']), rejectTargetLabels('rejected', ['bad-rejected'])],
            schema: {plain: ['bad-plain'], tuple: [['bad-supported'], () => true, [['bad-fallback']]]}}, 'module');
        expect(errors).toHaveLength(6);
        expect(errors.every(error => error.includes('SPEC-3 module.'))).toBe(true);
        expect(validateModuleLabelContract({}, 'empty')).toEqual([]);
    });

    it('validates compatibility choice reads and rejects removed metadata declarations', () => {
        const errors = validateModuleLabelContract({schema: {
            choice: [[Scope.IntegerNumbers], withLabelChoices(() => true, {
                kind: 'alternatives', alternatives: [['bad-alternative']], equivalenceGroups: [[['bad-equivalence']]],
                contextLabels: ['bad-context'], defaults: [{labels: ['bad-default'], whenAll: ['bad-when-all'], whenNone: ['bad-when-none']}],
                restrictions: [{whenAll: ['bad-restriction-all'], whenNone: ['bad-restriction-none'], alternatives: [['bad-alternative']]}]
            })],
            predicate: [[Scope.IntegerNumbers], withLabelChoices(() => true, {kind: 'target', predicate: {all: ['bad-predicate']}})]
        }}, 'module');
        expect(errors).toHaveLength(9);
        expect(errors.filter(error => error.includes('bad-restriction'))).toHaveLength(2);
        expect(errors.every(error => error.includes('.choices: unknown descriptor'))).toBe(true);
        expect(validateModuleLabelContract({requiredLabels: [], rejectedLabels: []} as any, 'removed'))
            .toEqual([
                'SPEC-V4 removed.requiredLabels: removed declaration; use compatibility target policies.',
                'SPEC-V4 removed.rejectedLabels: removed declaration; use compatibility target policies.'
            ]);
    });

    it('validates inferred output eligibility without executing inference or requiring all outputs together', () => {
        const infer = vi.fn(() => { throw new Error('static validation must not execute inference'); });
        expect(validateModuleLabelContract({inferredLabels: [
            {produces: [Scope.NumbersWithZero, Scope.NumbersWithoutZero], infer}
        ]}, 'module')).toEqual([]);
        const errors = validateModuleLabelContract({inferredLabels: [
            {produces: ['unknown', Area.CircularShapes], infer}
        ]}, 'module');
        expect(errors).toEqual([
            "SPEC-3 module.inferredLabels[0].produces: unknown descriptor 'unknown'.",
            `SPEC-3 module.inferredLabels[0].produces: '${Area.CircularShapes}' has constituent children and is ineligible.`
        ]);
        expect(infer).not.toHaveBeenCalled();
        expect(validateInferredLabelDeclarations(undefined, 'module')).toEqual([]);
        expect(validateInferredLabelDeclarations([], 'module')).toEqual([]);
    });

    it.each([null, {}, 'invalid'].map(value => [value]))('rejects a malformed inferred-label collection: %s', value => {
        expect(validateInferredLabelDeclarations(value, 'module'))
            .toEqual(['SPEC-12 module.inferredLabels: expected an array.']);
    });

    it.each([null, [], 'invalid'].map(value => [value]))('rejects a malformed inferred-label entry: %s', value => {
        expect(validateInferredLabelDeclarations([value], 'module'))
            .toEqual(['SPEC-12 module.inferredLabels[0]: expected a declaration with produces and infer.']);
    });

    it.each([undefined, [], [''], [1], Array(1), Scope.IntegerNumbers].map(value => [value]))('rejects invalid produces bounds: %s', produces => {
        expect(validateInferredLabelDeclarations([{produces, infer: () => []}], 'module'))
            .toEqual(['SPEC-12 module.inferredLabels[0].produces: expected a nonempty array of descriptor strings.']);
    });

    it('rejects repeated output descriptors and missing callbacks', () => {
        expect(validateInferredLabelDeclarations([{produces: [Scope.IntegerNumbers, Scope.IntegerNumbers]}], 'module'))
            .toEqual([
                'SPEC-12 module.inferredLabels[0].produces: descriptors must be unique.',
                'SPEC-12 module.inferredLabels[0].infer: expected a function.'
            ]);
        expect(validateInferredLabelDeclarations(Array(1), 'module'))
            .toEqual(['SPEC-12 module.inferredLabels[0]: expected a declaration with produces and infer.']);
    });

    it('requires Area and Ability without requiring Scope or limiting conjunctions', () => {
        expect(validateTargetLabelContract([Area.Addition, Ability.ProcedureExecution], 'target')).toEqual([]);
        expect(validateTargetLabelContract([Area.Addition, Area.Subtraction, Ability.ProcedureExecution,
            Ability.ProcedureUnderstanding, Scope.NumbersSmaller20], 'target')).toEqual([]);
        expect(validateTargetLabelContract([], 'target')).toEqual([
            'TSPEC-14 target: missing Area.', 'TSPEC-14 target: missing Ability.'
        ]);
    });

    it('checks actual annotation coverage in the specialization direction and never copies claims', () => {
        expect(() => assertResolvedTargetCoverage([Area.Square], [Area.Rectangle], 'sample')).not.toThrow();
        const labels = [Area.Rectangle];
        expect(() => assertResolvedTargetCoverage(labels, [Area.Square], 'sample')).toThrow('SPEC-1 sample');
        expect(labels).toEqual([Area.Rectangle]);
        expect(() => assertResolvedTargetCoverage(['unknown'], [], 'sample')).toThrow('SPEC-3');
    });

    it('uses each supplied context for eligibility changes without contaminating the pinned release', () => {
        const base = descriptors(['parent', 'child']);
        const before = createLabelContractIndex(createOntologyContext(base));
        const after = createLabelContractIndex(createOntologyContext([
            ...base, fact(iri('child'), RELATION_IRIS.partOf, iri('parent'))
        ]));
        expect(before.validate([iri('parent')], 'before')).toEqual([]);
        expect(after.validate([iri('parent')], 'after')).toHaveLength(1);
        expect(before.validate([iri('parent')], 'before')).toEqual([]);
        expect(createLabelContractIndex().validate([Area.Rectangle], 'release')).toEqual([]);
        expect(createLabelContractIndex().validate([Area.CircularShapes], 'release')).toHaveLength(1);
    });
});
