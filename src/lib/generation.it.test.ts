import { beforeAll, describe, expect, it } from 'vitest';
import {
    buildCompatibleModulePairIndex,
    computeSampleKey,
    computeSampleSeed,
    generateSampleByKey,
    generateTargetSamples,
    loadGeneratorCatalog,
    loadViewCatalog,
    diagnoseTargetMatches,
    matchTargets,
    SampleIdentity
} from './generation.ts';
import {loadTargets} from './spec-catalog.ts';
import { isProblemTypeCompatible } from './type-parser.ts';
import {extractSchemaLabels} from './utils.ts';
import {generatePlannedDraw} from './planned-generation.ts';

// In catalog file order: numbered grades, high school conceptual categories, kindergarten.
const ccssPrefixes = ['1.', '2.', '3.', '4.', '5.', '6.', '7.', '8.', 'A-', 'F-', 'G-', 'N-', 'S-', 'K.'] as const;
let generatorCatalog: Awaited<ReturnType<typeof loadGeneratorCatalog>>;
let viewCatalog: Awaited<ReturnType<typeof loadViewCatalog>>;
let targets: Awaited<ReturnType<typeof loadTargets>>;

beforeAll(async () => {
    [generatorCatalog, viewCatalog, targets] = await Promise.all([
        loadGeneratorCatalog(),
        loadViewCatalog(),
        loadTargets('ccss')
    ]);
}, 90000);

describe('catalogs and end-to-end matching', () => {
    it('routes CCSS comparison targets to representation-compatible views', async () => {
        const pairIndex = buildCompatibleModulePairIndex(generatorCatalog, viewCatalog);
        const indexedPairs = new Set(pairIndex.orderedPairs.map(({generator, view}) =>
            `${generator.generatorId}\u0000${view.viewId}`));
        const exhaustivelyCompatiblePairs = new Set(generatorCatalog.flatMap(generator =>
            viewCatalog
                .filter(view => generator.problemType != null
                    && view.problemType != null
                    && isProblemTypeCompatible(generator.problemType, view.problemType))
                .map(view => `${generator.generatorId}\u0000${view.viewId}`)
        ));
        expect(indexedPairs).toEqual(exhaustivelyCompatiblePairs);

        const {tuples} = matchTargets(
            targets,
            generatorCatalog,
            viewCatalog,
            {pairIndex}
        );
        const diagnostic = diagnoseTargetMatches(
            targets,
            generatorCatalog,
            viewCatalog,
            {pairIndex}
        );
        const tupleKey = (tuple: typeof tuples[number]) =>
            `${tuple.target.id}\u0000${tuple.generatorId}\u0000${tuple.viewId}`;
        expect(tuples.map(tupleKey)).toEqual(diagnostic.tuples.map(tupleKey));
        const viewsFor = (targetPrefix: string) => new Set(
            tuples
                .filter(tuple => tuple.target.id.startsWith(targetPrefix))
                .map(tuple => tuple.viewId)
        );

        expect(viewsFor('K.CC.C.6-compare-groups')).toEqual(new Set([
            'numbers-compare-counting',
            'numbers-compare-matching'
        ]));
        expect(viewsFor('K.CC.C.7-compare-numerals')).toEqual(new Set([
            'numbers-compare'
        ]));
        expect(viewsFor('1.NBT.B.3-place-value-comparison')).toEqual(new Set([
            'numbers-place-value-comparison'
        ]));
    }, 90000);

    it('loads complete catalogs and an exact partition of CCSS targets', () => {
        expect(generatorCatalog.length).toBeGreaterThan(0);
        expect(viewCatalog.length).toBeGreaterThan(0);
        expect(targets.length).toBeGreaterThan(0);
        expect(ccssPrefixes.flatMap(prefix => targets.filter(target => target.id.startsWith(prefix))))
            .toEqual(targets);

        for (const view of viewCatalog) {
            expect(new Set(view.supportedLabels)).toEqual(new Set([
                ...(view.spec.generalLabels ?? []),
                ...extractSchemaLabels(view.schema)
            ]));
        }

        for (const gen of generatorCatalog) {
            expect(gen.generatorId).toBeTruthy();
            expect(Array.isArray(gen.labels)).toBe(true);
        }
    }, 60000);

    it.each(ccssPrefixes)('checks every compatible pair and rejection for CCSS prefix %s', prefix => {
        const gradeTargets = targets.filter(target => target.id.startsWith(prefix));
        const {tuples, rejections} = diagnoseTargetMatches(gradeTargets, generatorCatalog, viewCatalog);

        for (const tuple of tuples) {
            const gen = generatorCatalog.find(g => g.generatorId === tuple.generatorId)!;
            const view = viewCatalog.find(v => v.viewId === tuple.viewId)!;
            expect(gen.problemType).toBeTruthy();
            expect(view.problemType).toBeTruthy();
            expect(isProblemTypeCompatible(gen.problemType!, view.problemType!)).toBe(true);
        }

        for (const rejection of rejections) {
            expect([
                'unsupported-label',
                'missing-required-label',
                'rejected-label',
                'empty-label-domain',
                'incompatible-label-variants'
            ])
                .toContain(rejection.verdict.reason);
        }
    }, 60000);

    it('matches CCSS and replays the same first sample by key', async () => {
        // The preceding indexed/exhaustive test proves these complete ordered
        // tuple lists equal; this retains the original first diagnostic tuple.
        const {tuples} = matchTargets(targets, generatorCatalog, viewCatalog);
        expect(tuples.length).toBeGreaterThan(0);
        const tuple = tuples[0];
        const identity: SampleIdentity = {
            targetId: tuple.target.id,
            generatorId: tuple.generatorId,
            viewId: tuple.viewId,
            split: 'train',
            mode: 'question',
            instanceIdx: 0
        };
        const sampleKey = computeSampleKey(identity);
        const replayed = await generateSampleByKey({ sampleKey, attempt: 1, specName: 'ccss' });

        const generator = generatorCatalog.find(g => g.generatorId === tuple.generatorId)!.generator;
        const direct = generatePlannedDraw({
            generator,
            viewSchema: viewCatalog.find(view => view.viewId === tuple.viewId)!.schema,
            plan: tuple.plan,
            sampleKey,
            attempt: 1,
            seed: computeSampleSeed(sampleKey, 1)
        });

        expect(replayed.identity).toEqual(identity);
        expect(replayed.stub).toEqual(direct.stub);
        expect(replayed.preparedView).toEqual(direct.view);
        expect(replayed.replay).toEqual(direct.replay);
    }, 60000);

    it('generates all samples for a single target deterministically', async () => {
        const { tuples } = matchTargets(targets, generatorCatalog, viewCatalog);
        const target = tuples[0].target;

        const first = generateTargetSamples(target, generatorCatalog, viewCatalog);
        const second = generateTargetSamples(target, generatorCatalog, viewCatalog);

        expect(first.length).toBeGreaterThan(0);
        expect(first).toEqual(second);

        const questionCount = first.filter(s => s.identity.mode === 'question').length;
        const solutionCount = first.filter(s => s.identity.mode === 'solution').length;
        expect(questionCount).toBe(solutionCount);

        const keys = new Set(first.map(s => s.sampleKey));
        expect(keys.size).toBe(first.length);
    }, 60000);
});
