import {resolve} from 'node:path';
import {beforeAll, describe, expect, it} from 'vitest';
import {spec as gradeThreeTargets} from '../spec/ccss/grade-03.ts';
import {createDependencyGraphSnapshot} from './dependency-planner.ts';
import {loadGeneratorCatalog, loadViewCatalog, type GeneratorCatalogEntry,
    type ViewCatalogEntry} from './generation.ts';
import {generateModuleSamples, type SampleFingerprintIndex} from './generation-orchestration.ts';
import {buildCompatibleModulePairIndex, buildDependencyMatchingIndex, matchTargets,
    restorePersistedMatchTuples, type MatchTuple} from './matching.ts';

let generator: GeneratorCatalogEntry;
let views: ViewCatalogEntry[];
const viewIds = ['numbers-fraction-line-explanation', 'numbers-fraction-line-formalization'];

beforeAll(async () => {
    const [generators, selectedViews] = await Promise.all([
        loadGeneratorCatalog(undefined, undefined, new Map([['fraction-whole-equivalence',
            resolve('src/generators/fraction/fraction-whole-equivalence/generator.ts')]])),
        loadViewCatalog(undefined, undefined, new Map(viewIds.map(id => [id,
            resolve(`src/visuals/views/numbers/${id}/view.tsx`)])))
    ]);
    [generator] = generators;
    views = selectedViews;
}, 60_000);

describe('persisted matching sample order', () => {
    it('preserves collision-sensitive fraction samples through the incremental restoration path', () => {
        const targets = gradeThreeTargets.filter(target =>
            target.id.startsWith('3.NF.A.3c-whole-numbers-as-fractions~'));
        expect(targets.map(target => target.id.split('~')[1])).toEqual(['a3ecb7d2', '0e5bee6e']);
        const pairIndex = buildCompatibleModulePairIndex([generator], views);
        const fresh = matchTargets(targets, [generator], views, {pairIndex}).tuples;
        expect(fresh).toHaveLength(4);
        const persisted = JSON.parse(JSON.stringify(createDependencyGraphSnapshot([], undefined,
            buildDependencyMatchingIndex(targets, fresh)))).matching_index;
        expect(Object.keys(persisted.matched_pair_keys_by_target)).toEqual(targets.map(target => target.id).reverse());
        const restored = restorePersistedMatchTuples(targets, pairIndex, persisted);
        expect(restored).toEqual(fresh);

        const viewsById = new Map(views.map(view => [view.viewId, view]));
        const generate = (tuples: MatchTuple[]) => {
            const trainTasks: SampleFingerprintIndex = new Map();
            const trainContent: SampleFingerprintIndex = new Map();
            const train = generateModuleSamples(generator, viewsById, tuples, 'train', trainTasks, trainContent);
            const val = generateModuleSamples(generator, viewsById, tuples, 'val',
                new Map(), new Map(), trainTasks, trainContent);
            return [...train, ...val].sort((a, b) => a.sampleKey < b.sampleKey ? -1 : 1);
        };
        const expected = generate(fresh);
        expect(expected).toHaveLength(10);
        expect(expected.some(sample => sample.attempt > 1)).toBe(true);
        // Compare all replay/provenance fields, including labels, plans and associations.
        expect(generate(restored)).toEqual(expected);
        // This fixture must detect changed collision winners, not merely array order.
        const attempts = (samples: ReturnType<typeof generate>) =>
            samples.map(sample => [sample.sampleKey, sample.attempt]);
        expect(attempts(generate([...fresh].reverse()))).not.toEqual(attempts(expected));
    });
});
