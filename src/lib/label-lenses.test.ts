import {describe, expect, it} from 'vitest';
import {Area, Scope, bundledContext} from 'edugraph-ts/generated';
import {createOntologyContext, RELATION_IRIS, type OntologyStatement} from 'edugraph-ts/core';
import type {LabelLensCatalog} from '../types/label-lenses.ts';
import {labelLenses} from '../validation/label-lenses.ts';
import {createLabelLensRegistry, labelLensRegistry} from './label-lenses.ts';

const registry = labelLensRegistry;
describe('optional annotation lens membership', () => {
    it('pins fourteen disjoint families to eligible ontology members, retaining general eligible claims', () => {
        expect(registry.snapshot.lenses.map(lens => [lens.id, lens.members.length])).toEqual([
            ['base', 5], ['dividendDigits', 5], ['dividendType', 3], ['divisorDigits', 4], ['divisorType', 3],
            ['largestOperandDigits', 5], ['numberKind', 26], ['numberRepresentation', 19], ['operandCount', 5], ['range', 21],
            ['referenceFrames', 3], ['sign', 3], ['smallestOperandDigits', 4], ['zero', 3]
        ]);
        expect(registry.snapshot.lenses.every(lens => lens.completeness === 'owner-contract')).toBe(true);
        const members = registry.snapshot.lenses.flatMap(lens => lens.members);
        expect(new Set(members).size).toBe(members.length);
        expect(members.every(member => bundledContext.isLabelEligible(member))).toBe(true);
        expect(registry.suppliedLensIds([Scope.OperandCardinality])).toEqual([]);
        expect(registry.suppliedLensIds([Scope.LargestOperandDigitCount])).toEqual([]);
    });

    it('exposes only the concrete division types and keeps exact counts under the multiple-operand fallback', () => {
        const members = (id: string) => registry.snapshot.lenses.find(lens => lens.id === id)!.members;
        expect(members('dividendType')).toEqual([Scope.DecimalDividend, Scope.FractionDividend, Scope.IntegerDividend]);
        expect(members('divisorType')).toEqual([Scope.DecimalDivisor, Scope.FractionDivisor, Scope.IntegerDivisor]);
        expect(registry.suppliedLensIds(['FractionDividend', Scope.DecimalDivisor, 'TwoDigitDividend']))
            .toEqual(['dividendDigits', 'dividendType', 'divisorType']);
        expect(members('operandCount')).toEqual([Scope.FourOperands, Scope.MultipleOperands, Scope.SingleOperand,
            Scope.ThreeOperands, Scope.TwoOperands]);
        for (const exact of [Scope.TwoOperands, Scope.ThreeOperands, Scope.FourOperands]) {
            expect(bundledContext.traverse(exact, RELATION_IRIS.specializes)).toContain(Scope.MultipleOperands);
        }
        expect(bundledContext.traverse(Scope.SingleOperand, RELATION_IRIS.specializes)).not.toContain(Scope.MultipleOperands);
    });

    it('activates only supplied families, independently of Areas and other digit roles', () => {
        expect(registry.suppliedLensIds([Area.EquationSolving, Scope.ThreeOperands, Scope.SingleDigitLargestOperand]))
            .toEqual(['largestOperandDigits', 'operandCount']);
        expect(registry.suppliedLensIds([])).toEqual([]);
        expect(registry.suppliedLensIds(['ThreeOperands', 'SingleDigitLargestOperand', 'EquationSolving', 'unknown']))
            .toEqual(registry.suppliedLensIds([Scope.ThreeOperands, Scope.SingleDigitLargestOperand]));
        expect(registry.suppliedLensIds(['Addition', 'unknown', 'https://other.example/ThreeOperands'])).toEqual([]);
        expect(registry.suppliedLensIds([Area.Addition, 'unknown'])).toEqual([]);
        expect(registry.suppliedLensIds([Scope.ProperFractions, Scope.ImproperFractions, Scope.TenthDecimals, Scope.IntegerNumbers]))
            .toEqual(['numberKind']);
        expect(registry.suppliedLensIds([Scope.ArabicNumerals, Scope.BaseTenBlocks, Scope.Base10]))
            .toEqual(['base', 'numberRepresentation']);
        expect(registry.suppliedLensIds([Scope.NumbersLarger10, Scope.NumbersSmaller100])).toEqual(['range']);
    });

    it('exports a portable snapshot and binds family semantics rather than declaration order', () => {
        const catalog = {...labelLenses, lenses: [...labelLenses.lenses].reverse(),
            conflicts: [...labelLenses.conflicts].reverse().map(rule => ({...rule, labels: [...rule.labels].reverse()}))};
        const equivalent = createLabelLensRegistry(catalog);
        expect(equivalent.policyHash).toBe(registry.policyHash);
        expect(JSON.parse(JSON.stringify(equivalent.snapshot))).toEqual(registry.snapshot);
        const changed = createLabelLensRegistry({...catalog, conflicts: []});
        expect(changed.policyHash).not.toBe(registry.policyHash);
    });

    it('hashes differently encoded ontology assertions in a stable order', () => {
        const assertions: OntologyStatement[] = ['\u00e9', 'e\u0301'].map(object => ({
            subject: Scope.Base10,
            predicate: 'http://www.w3.org/2000/01/rdf-schema#comment',
            object,
            objectKind: 'Literal',
            source: 'fixture.ttl',
            sourceKind: 'descriptors'
        }));
        const forward = createOntologyContext([...bundledContext.statements, ...assertions]);
        const reversed = createOntologyContext([...bundledContext.statements, ...assertions.reverse()]);
        expect(createLabelLensRegistry(labelLenses, reversed).policyHash)
            .toBe(createLabelLensRegistry(labelLenses, forward).policyHash);
    });

    it.each([
        ['version', (value: any) => {value.version = 2;}],
        ['empty ID', (value: any) => {value.lenses[0].id = '';}],
        ['duplicate ID', (value: any) => {value.lenses.push(value.lenses[0]);}],
        ['unknown root', (value: any) => {value.lenses[0].root = 'unknown';}],
        ['Area root', (value: any) => {value.lenses[0].root = Area.Addition;}],
        ['overlap', (value: any) => {value.lenses.push({...value.lenses[0], id: 'overlapping'});}],
        ['empty conflict ID', (value: any) => {value.conflicts[0].id = '';}],
        ['duplicate conflict ID', (value: any) => {value.conflicts.push(value.conflicts[0]);}],
        ['unknown conflict family', (value: any) => {value.conflicts[0].lensId = 'unknown';}],
        ['one conflict member', (value: any) => {value.conflicts[0].labels = [Scope.NumbersWithZero];}],
        ['wrong conflict member', (value: any) => {value.conflicts[0].labels.push(Scope.Base10);}]
    ])('rejects malformed or ambiguous catalog: %s', (_name, change) => {
        const catalog = structuredClone(labelLenses); change(catalog);
        expect(() => createLabelLensRegistry(catalog)).toThrow('Label lenses:');
    });

    it('binds structural membership, eligibility and descriptor meaning to policy identity', () => {
        const iri = (name: string) => `https://fixture.example/${name}`;
        const statement = (subject: string, predicate: string, object: string): OntologyStatement =>
            ({subject, predicate, object, source: 'fixture.ttl', sourceKind: 'descriptors'});
        const base = [...bundledContext.statements.filter(item => item.sourceKind === 'schema'),
            ...['root', 'member'].map(name => statement(iri(name),
                'http://www.w3.org/1999/02/22-rdf-syntax-ns#type', 'http://edugraph.io/edu#Scope'))];
        const catalog: LabelLensCatalog = {version: 1, lenses: [{id: 'fixture', root: iri('root')}], conflicts: []};
        const before = createLabelLensRegistry(catalog, createOntologyContext(base));
        const linked = [...base, statement(iri('member'), RELATION_IRIS.partOf, iri('root'))];
        const after = createLabelLensRegistry(catalog, createOntologyContext(linked));
        expect(before.suppliedLensIds([iri('member')])).toEqual([]);
        expect(after.suppliedLensIds([iri('member')])).toEqual(['fixture']);
        expect(after.policyHash).not.toBe(before.policyHash);
        const clarified = createLabelLensRegistry(catalog, createOntologyContext([...linked,
            {...statement(iri('member'), 'http://www.w3.org/2000/01/rdf-schema#isDefinedBy', 'Clarified meaning.'), objectKind: 'Literal'}]));
        expect(clarified.policyHash).not.toBe(after.policyHash);
    });
});
