import {describe, expect, it, vi} from 'vitest';
import type {GeneratorCatalogEntry, ViewCatalogEntry} from '../../../lib/generation.ts';
import {generateModuleSamples} from '../../../lib/generation-orchestration.ts';
import {assertResolvedTargetCoverage} from '../../../lib/label-contracts.ts';
import {matchTargets} from '../../../lib/matching.ts';
import {bindingsForSelection, selectionAdmittedByPlan} from '../../../lib/planned-generation.ts';
import {extractSchemaLabels} from '../../../lib/utils.ts';
import {spec as tensArithmeticSource} from '../../../spec/ccss/grade-01.ts';
import {spec as viewSpec, PlaceValueArithmeticModelViewSchema} from '../../../visuals/views/place-value/place-value-arithmetic-model/spec.ts';
import {PlaceValueArithmeticGenerator} from './generator.ts';
import {spec, PlaceValueArithmeticGeneratorSchema} from './spec.ts';

describe('place-value target association', () => {
    it('lets the same whole-tens task cover an explicit subtraction target after duplicate exhaustion', () => {
        const source = tensArithmeticSource.find(target => target.id === '1.NBT.B.2c-multiples-of-ten~322116ef')!;
        const target = tensArithmeticSource.find(target => target.id === '1.NBT.C.6-concrete-place-value-subtraction~6d03556a')!;
        expect(source).toBeDefined();
        expect(target).toBeDefined();
        const generator: GeneratorCatalogEntry = {
            generatorId: spec.generatorId,
            generator: new PlaceValueArithmeticGenerator(),
            spec, schema: PlaceValueArithmeticGeneratorSchema, generalLabels: [...spec.generalLabels],
            labels: [...new Set([...spec.generalLabels, ...extractSchemaLabels(PlaceValueArithmeticGeneratorSchema)])],
            problemType: 'PlaceValueArithmeticProblem',
            module: {id: spec.generatorId, relativePath: spec.generatorId, absolutePath: '', category: 'place-value'}
        };
        const view: ViewCatalogEntry = {
            viewId: viewSpec.viewId, spec: viewSpec, schema: PlaceValueArithmeticModelViewSchema,
            generalLabels: [...viewSpec.generalLabels], supportedLabels: [...viewSpec.generalLabels],
            problemType: 'PlaceValueArithmeticProblem',
            module: {id: viewSpec.viewId, relativePath: viewSpec.viewId, absolutePath: '', category: 'place-value'}
        };
        const tuples = matchTargets([source, target], [generator], [view]).tuples;
        expect(tuples).toHaveLength(2);
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
        try {
            const samples = generateModuleSamples(generator, new Map([[view.viewId, view]]), tuples,
                'train', new Map(), new Map());
            expect(samples).toHaveLength(2);
            expect(samples.every(sample => sample.identity.targetId === source.id)).toBe(true);
            const representative = samples.find(sample => sample.associatedTargetIds.has(target.id));
            expect(representative).toBeDefined();
            expect(representative!.problem.data).toMatchObject({operation: 'subtraction', num1: 20, num2: 10, answer: 10});
            expect(() => assertResolvedTargetCoverage(representative!.problem.labels, target.labels, target.id)).not.toThrow();
            const targetPlan = tuples.find(tuple => tuple.target.id === target.id)!.plan;
            const admitted = selectionAdmittedByPlan(targetPlan, representative!.plan, representative!.replay.selection);
            expect(admitted).not.toBeNull();
            expect(representative!.associatedSelections.get(target.id)).toEqual(admitted);
            expect(bindingsForSelection(targetPlan, admitted!)).toEqual(
                bindingsForSelection(representative!.plan, representative!.replay.selection));
            expect(warn.mock.calls.some(([message]) => String(message).includes(`Linked ${target.id}`))).toBe(true);
            expect(warn.mock.calls.some(([message]) => String(message).includes(`Skipping ${target.id}`))).toBe(false);
        } finally {
            warn.mockRestore();
        }
    });
});
