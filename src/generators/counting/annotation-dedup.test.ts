import {describe, expect, it, vi} from 'vitest';
import {Area, Scope} from 'edugraph-ts';
import {extractSchemaLabels} from '../../lib/utils.ts';
import {generateModuleSamples} from '../../lib/generation-orchestration.ts';
import type {GeneratorCatalogEntry, ViewCatalogEntry} from '../../lib/generation.ts';
import {matchTargets} from '../../lib/matching.ts';
import {spec as countingSource} from '../../spec/ccss/kindergarten.ts';
import {spec as additionSource} from '../../spec/ccss/grade-01.ts';
import {spec as multiStepSource} from '../../spec/ccss/grade-02.ts';
import type {ProblemGenerator} from '../../types/ml-engine.ts';
import type {GeneratorSpec} from '../../types/generator-spec.ts';
import type {ViewSpec} from '../../types/view-spec.ts';
import type {ConfigSchema} from '../../types/schema.ts';
import {CountingIncDecGenerator} from './counting-inc-dec/generator.ts';
import {spec as offsetSpec} from './counting-inc-dec/spec.ts';
import {CountingSequenceGenerator} from './counting-sequence/generator.ts';
import {spec as sequenceSpec} from './counting-sequence/spec.ts';
import {spec as offsetView, CountingIncDecViewSchema} from '../../visuals/views/counting/counting-inc-dec/spec.ts';
import {spec as sequenceView, CountingNumberSequenceViewSchema} from '../../visuals/views/counting/counting-number-sequence/spec.ts';

function catalogs(generator: ProblemGenerator, spec: GeneratorSpec, viewSpec: ViewSpec, viewSchema: ConfigSchema, problemType: string) {
    const module = (id: string) => ({id, relativePath: id, absolutePath: '', category: null});
    const entry = {generatorId: spec.generatorId, generator, schema: generator.schema, spec,
        generalLabels: spec.generalLabels, labels: [...spec.generalLabels, ...extractSchemaLabels(generator.schema)],
        module: module(spec.generatorId), problemType} as GeneratorCatalogEntry;
    const view = {viewId: viewSpec.viewId, schema: viewSchema, spec: viewSpec,
        generalLabels: viewSpec.generalLabels, supportedLabels: [...viewSpec.generalLabels, ...extractSchemaLabels(viewSchema)],
        module: module(viewSpec.viewId), problemType} as ViewCatalogEntry;
    return {entry, view};
}

function generate(targets: {id: string; labels: string[]}[], entry: GeneratorCatalogEntry, view: ViewCatalogEntry) {
    const tuples = matchTargets(targets, [entry], [view]).tuples;
    expect(tuples).toHaveLength(targets.length);
    const warning = vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
        return generateModuleSamples(entry, new Map([[view.viewId, view]]), tuples, 'train', new Map(), new Map());
    } finally { warning.mockRestore(); }
}

const productionTargets = [...countingSource, ...additionSource, ...multiStepSource];
function target(id: string) {
    const result = productionTargets.find(item => item.id === id);
    expect(result, `Production target ${id}`).toBeDefined();
    return result!;
}

describe('counting annotations retain target evidence through task deduplication', () => {
    it('associates the successor-principle target after broad counting targets exhaust its four tasks', () => {
        const {entry, view} = catalogs(new CountingIncDecGenerator(), offsetSpec, offsetView,
            CountingIncDecViewSchema, 'CountingOneOffsetProblem');
        const narrow = 'K.CC.B.4c-one-larger~762240a1';
        const targets = [
            target('1.NBT.A.1-count-to-120~7f589ee2'),
            target('2.NBT.A.2-count-within-1000~5b4c7d86'),
            target(narrow)
        ];
        const samples = generate(targets, entry, view);
        expect(new Set(samples.map(sample => sample.taskFingerprint)).size).toBe(4);
        expect(samples.some(sample => sample.associatedTargetIds.has(narrow))).toBe(true);
        for (const sample of samples) expect(sample.problem.labels).toEqual(expect.arrayContaining([
            Area.Increment, Scope.After, Scope.AdditiveCount
        ]));
        expect(new Set(samples.flatMap(sample => [sample.identity.targetId, ...sample.associatedTargetIds])))
            .toEqual(new Set(targets.map(target => target.id)));
    });

    it('associates explicit multiples-of-ten counting when its 10,20 task already exists', () => {
        const {entry, view} = catalogs(new CountingSequenceGenerator(), sequenceSpec, sequenceView,
            CountingNumberSequenceViewSchema, 'CountingSequenceProblem');
        const narrow = 'K.CC.A.1-count-to-100~1df5f9d8';
        const targets = [
            target('2.NBT.A.2-count-within-1000~1d977dc9'),
            target(narrow)
        ];
        const samples = generate(targets, entry, view);
        const representative = samples.find(sample => sample.associatedTargetIds.has(narrow));
        expect(representative).toBeDefined();
        expect(representative!.problem.data).toEqual({sequence: [10, 20], stepSize: 10});
        expect(representative!.problem.labels).toContain(Scope.MultiplesOf10);
        for (const sample of samples) {
            const data = sample.problem.data as {sequence: number[]};
            expect(sample.problem.labels.includes(Scope.MultiplesOf10))
                .toBe(data.sequence.every(value => value % 10 === 0));
        }
        expect(new Set(samples.flatMap(sample => [sample.identity.targetId, ...sample.associatedTargetIds])))
            .toEqual(new Set(targets.map(target => target.id)));
    });
});
