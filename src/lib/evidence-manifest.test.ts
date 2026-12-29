import {Ability, Area} from 'edugraph-ts/generated';
import {describe, expect, it} from 'vitest';
import {targetLookupKey} from './asset-index.ts';
import {planCompatibility, sampleGenerationPlan} from './compatibility.ts';
import {digestContent} from './content-identity.ts';
import {evidenceKey, type EvidenceJob} from './evidence-graph.ts';
import {
    bindEvidence, checkManifest, type EvidenceManifest, evidenceQaReference, historicalReviews, planEvidenceDelta,
    type PoolSample, projectEvidence, projectReleaseEvidence, selectPhysicalEvidence, withEvidencePartners
} from './evidence-manifest.ts';
import {
    computeSampleFilename, computeSampleKey, computeSampleSeed, type MatchTuple, type SampleMode, type SampleSplit
} from './generation.ts';
import {CANONICAL_RENDERER_ID} from './render-environment.ts';

const labels = [Area.Addition, Ability.ProcedureExecution].sort();

function match(id: string, requested = labels, viewLabels: string[] = [], inputHash = 'source'): MatchTuple {
    const identity = {targetId: id, generatorId: 'math', viewId: 'solve'};
    const result = planCompatibility({
        identity, inputHash, targetLabels: requested, generatorLabels: labels, viewLabels, fields: []
    });
    if (!result.supported) throw new Error(result.reason);
    return {target: {id, labels: requested}, generatorId: identity.generatorId, viewId: identity.viewId, plan: result.plan};
}

function job(physical = 'original', consumers = ['first', 'preview'], requested = labels): EvidenceJob {
    const tuple = match(physical, requested);
    const path = {
        labels: requested, generator: tuple.generatorId, view: tuple.viewId, status: 'adopt' as const,
        samples: [], links: [], rejected: [], issues: [],
        consumers: consumers.map(spec => ({
            spec, targetIds: [spec + '-request', spec + '-alias'], isolated: spec === 'preview',
            plan: match(spec + '-request', requested).plan
        }))
    };
    return {tuple, path, pin: {key: evidenceKey(path), spec: 'first', targetId: physical,
        isolated: false, renderHash: 'inputs', validationAttempted: true}};
}

function pair({pin, tuple}: EvidenceJob, split: SampleSplit = 'train'): PoolSample[] {
    const {plan, generatorId, viewId} = tuple;
    return (['question', 'solution'] as SampleMode[]).map(mode => {
        const identity = {targetId: pin.targetId, generatorId, viewId, split, mode, instanceIdx: 0};
        const key = computeSampleKey(identity);
        return {
            split, image: digestContent(key), qaKey: digestContent('qa-' + key).sha256,
            row: {
                spec: pin.spec, target_id: pin.targetId, generator: generatorId, view: viewId, mode, instance: 0,
                sample_key: key, file_name: generatorId + '/' + computeSampleFilename(identity),
                labels: ['Addition', 'ProcedureExecution'], task_fingerprint: key, content_fingerprint: key,
                generation_plan: plan, generation_plan_hash: plan.hash,
                generation_replay: {version: 1, sampleKey: key, attempt: 1, seed: computeSampleSeed(key, 1),
                    selection: sampleGenerationPlan(plan, () => 0)}
            }
        };
    });
}

function link({row}: PoolSample, {tuple: {plan}}: EvidenceJob) {
    row.target_associations = [{
        spec: row.spec, target_id: plan.identity.targetId,
        generation_plan: plan, generation_plan_hash: plan.hash, selection: sampleGenerationPlan(plan, () => 0)
    }];
}

function manifest(jobs: EvidenceJob[], samples: PoolSample[]): EvidenceManifest {
    const specs = [...new Set(jobs.flatMap(item => item.path.consumers.map(c => c.spec)))];
    return {schema: 1, renderer: CANONICAL_RENDERER_ID, specs, samples, sources: {first: 'snapshot'},
        paths: bindEvidence(jobs, samples), historical: []};
}

describe('evidence manifest bindings', () => {
    it('replays each mode independently, preserving all authored IDs, original order and receipts', () => {
        const first = job();
        const samples = [...pair(first), ...pair(first, 'val')];
        const before = structuredClone(samples);
        const snapshot = manifest([first], samples);
        const {consumers, bindings} = snapshot.paths[0];
        expect(consumers).toMatchObject([
            {spec: 'first', dimension: 'content', ids: ['first-request', 'first-alias']},
            {spec: 'preview', dimension: 'content', ids: ['preview-request', 'preview-alias']}
        ]);
        expect(bindings.map(binding => binding.index)).toEqual([0, 1, 2, 3]);
        for (const {selections} of bindings) {
            expect(selections.map(s => s.planHash)).toEqual(consumers.map(c => c.plan));
        }
        const roundtrip = JSON.parse(JSON.stringify(snapshot)) as EvidenceManifest;
        checkManifest(roundtrip);
        expect(bindEvidence([first], roundtrip.samples)).toEqual(snapshot.paths);
        expect(samples).toEqual(before);
    });

    it('projects only selected consumers while retaining physical identity and exact requested labels', () => {
        const common = job();
        const extra = job('extra', ['preview'], [Area.Addition]);
        const samples = [...pair(common), ...pair(extra)];
        const before = structuredClone(samples);
        const snapshot = manifest([common, extra], samples);
        const first = projectEvidence(snapshot, ['first']);
        expect(first.paths).toHaveLength(1);
        expect(first.paths[0].consumers.map(c => c.spec)).toEqual(['first']);
        expect(first.paths[0].bindings[0].selections.map(s => s.planHash)).toEqual([common.path.consumers[0].plan.hash]);
        expect(first.targetLabels.get(targetLookupKey('first', 'first-alias'))).toEqual(labels);
        expect(first.targetLabels.has(targetLookupKey('preview', 'preview-alias'))).toBe(false);
        expect(first.samples.map(s => s.row.sample_key)).toEqual(samples.slice(0, 2).map(s => s.row.sample_key));
        expect(first.samples.every(s => s.row.target_associations?.length === 0)).toBe(true);
        const preview = projectEvidence(snapshot, ['preview']);
        expect(preview.samples).toHaveLength(4);
        expect(preview.paths[0].consumers.map(c => c.spec)).toEqual(['preview']);
        expect(preview.paths[0].bindings[0].selections.map(s => s.planHash)).toEqual([common.path.consumers[1].plan.hash]);
        expect(preview.samples[0].row).toMatchObject({spec: 'preview', target_id: 'preview-request',
            sample_key: samples[0].row.sample_key});
        const joint = projectEvidence(snapshot, ['preview', 'first']);
        expect(joint.samples).toHaveLength(4);
        expect(joint.samples[1].row.target_associations).toMatchObject([{spec: 'preview', target_id: 'preview-request'}]);
        expect(projectEvidence(snapshot, ['first', 'preview'])).toEqual(joint);
        expect(samples).toEqual(before);
        expect(() => projectEvidence(snapshot, ['unknown'])).toThrow('No shared snapshot');
    });

    it('keeps the original physical draw and QA namespace after its representative retires', () => {
        const active = job('retired', ['first']);
        const samples = pair(active);
        const [consumer] = active.path.consumers;
        consumer.targetIds = ['first-alias', 'another-alias'];
        consumer.plan = match('first-alias').plan;
        const snapshot = manifest([active], samples);
        const selection = selectPhysicalEvidence(snapshot, ['first']);
        const owner = selection.physical(selection.paths[0].bindings[0]);
        expect(owner).toBe(samples[0]);
        expect(evidenceQaReference(owner)).toMatchObject({
            spec: 'first', sampleKey: samples[0].row.sample_key, validationCacheKey: samples[0].qaKey
        });
        const projected = projectReleaseEvidence(snapshot, ['first']);
        expect([...projected.targetLabels.keys()]).toEqual(consumer.targetIds.map(id => targetLookupKey('first', id)));
        expect(projected.samples[0]).not.toHaveProperty('qaKey');
        expect(projected.samples[0].row.target_id).toBe('first-alias');
        expect(owner.row.target_id).toBe('retired');
    });

    it('restricts publication by consumer even on a mixed path and preserves manifest order', () => {
        const mixed = job('old', ['preview', 'first', 'second']);
        const preview = job('private', ['preview'], [Area.Addition]);
        preview.pin.isolated = true;
        const [question, solution] = pair(mixed);
        const snapshot = manifest([mixed, preview], [...pair(preview), solution, question]);
        const original = structuredClone(snapshot);
        const release = projectReleaseEvidence(snapshot, ['second', 'first']);
        expect(release.samples.map(s => s.row.mode)).toEqual(['solution', 'question']);
        expect(release.samples[0].row).toMatchObject({spec: 'first', target_id: 'first-request',
            target_associations: [{spec: 'second', target_id: 'second-request'}]});
        expect(release.paths).toHaveLength(1);
        expect(release.paths[0].bindings[0].selections).toEqual(snapshot.paths[0].bindings[0].selections.slice(1));
        expect(release.targetLabels.has(targetLookupKey('preview', 'preview-alias'))).toBe(false);
        const selection = selectPhysicalEvidence(snapshot, ['first']);
        expect(() => selection.physical(snapshot.paths[1].bindings[0])).toThrow('outside the selected evidence');
        expect(projectReleaseEvidence(snapshot, ['first', 'second'], ['second'])).toEqual(projectEvidence(snapshot, ['second']));
        expect(projectEvidence(snapshot, ['preview']).samples).toHaveLength(4);
        expect(() => projectReleaseEvidence(snapshot, ['first'], ['preview'])).toThrow('not eligible for release');
        expect(() => projectReleaseEvidence(snapshot, ['preview'])).toThrow('Isolated evidence path');
        expect(snapshot).toEqual(original);
    });

    it('rejects a missing physical sample before projecting the remaining bindings', () => {
        const active = job();
        const snapshot = manifest([active], pair(active));
        snapshot.paths[0].bindings[1].index = snapshot.samples.length;
        expect(() => selectPhysicalEvidence(snapshot, ['first'])).toThrow('Invalid shared sample');
        expect(() => projectEvidence(snapshot, ['preview'])).toThrow('Invalid shared sample');
        expect(() => projectReleaseEvidence(snapshot, ['first'])).toThrow('Invalid shared sample');
    });

    it('keeps complete paired artifacts when a linked solution survives the retirement of its original owner', () => {
        const original = job();
        const linked = job('secondary', ['still-active'], [Area.Addition]);
        const samples = pair(original);
        link(samples[1], linked);
        const before = manifest([original, linked], samples);
        expect(before.paths[1].bindings.map(binding => binding.index)).toEqual([1]);
        const {retained, work} = planEvidenceDelta([linked], before, false);
        expect(work).toEqual([]);
        expect(retained).toEqual(samples);
        const snapshot = manifest([linked], retained);
        const selection = selectPhysicalEvidence(snapshot, ['still-active']);
        expect(selection.samples).toEqual([samples[1]]);
        expect(selection.physical(selection.paths[0].bindings[0])).toBe(samples[1]);
        expect(withEvidencePartners(snapshot, selection.samples)).toEqual(samples);
        const projected = projectEvidence(snapshot, ['still-active']);
        expect(projected.samples.map(sample => sample.row.mode)).toEqual(['solution']);
        expect(projected.samples[0].row.target_id).toBe('still-active-request');
        const association = samples[1].row.target_associations![0];
        association.generation_plan_hash = 'wrong';
        expect(() => bindEvidence([linked], samples)).toThrow('Invalid historical association');
    });

    it('does not inflate coverage with a self reference or import foreign links', () => {
        const original = job();
        const samples = pair(original);
        link(samples[0], original);
        samples[1].row.target_associations = [{spec: 'elsewhere', target_id: original.pin.targetId}];
        expect(bindEvidence([original], samples)[0].bindings).toHaveLength(2);
    });

    it('rejects invalid manifest identities, duplicates and orphaned physical samples', () => {
        const current = job();
        const samples = pair(current);
        const snapshot = manifest([current], samples);
        expect(() => checkManifest({...snapshot, renderer: 'native'})).toThrow('Unsupported');
        expect(() => checkManifest({...snapshot, historical: undefined!})).toThrow('Incomplete shared');
        expect(() => checkManifest({...snapshot, paths: [...snapshot.paths, ...snapshot.paths]})).toThrow('Duplicate ownership');
        expect(() => checkManifest({...snapshot, samples: [...samples, samples[0]]})).toThrow('Duplicate physical');
        expect(() => bindEvidence([], samples)).toThrow('Orphaned');
        expect(() => bindEvidence([current], samples.slice(0, 1))).toThrow('Incomplete physical');
        expect(() => bindEvidence([current], pair(current, 'val'))).toThrow('Missing training evidence');
    });

    it('refuses tampered replay, file paths and mode metadata', () => {
        const current = job();
        for (const override of [{mode: 'question'}, {file_name: '../other.png'}, {instance: 1}, {generator: 'another'},
            {target_id: 'alias'}, {view: 'different'}, {spec: '../other'}, {spec: '..\\other'}]) {
            const rows = pair(current);
            Object.assign(rows[1].row, override);
            expect(() => bindEvidence([current], rows)).toThrow('Invalid physical identity');
        }
        const [q, s] = pair(current);
        expect(() => bindEvidence([current], [q, {...s, split: 'val'}])).toThrow('Invalid physical identity');
        s.row.generation_replay = {...s.row.generation_replay!, seed: -1};
        expect(() => bindEvidence([current], [q, s])).toThrow(/replay/);
    });

    it('rejects stale inputs, missing published labels or a consumer that cannot admit the selection', () => {
        const original = job();
        const samples = pair(original);
        const changed = {...original, tuple: match('original', labels, [], 'other-source')};
        expect(() => bindEvidence([changed], samples)).toThrow('Incompatible plan');
        original.path.consumers[1].plan = match('preview-request', labels, [Ability.ProcedureExecution]).plan;
        expect(() => bindEvidence([original], samples)).toThrow('preview:preview-request rejects');
        delete samples[0].row.labels;
        expect(() => bindEvidence([original], samples)).toThrow('Incompatible plan');
    });
});

describe('evidence delta', () => {
    it('adds and removes consumers without resampling the original even after a QA-only change', () => {
        const source = job();
        const snapshot = manifest([source], pair(source));
        const active = job('original', ['preview', 'third']);
        snapshot.samples[1].qaKey = 'updated-checklist';
        const first = planEvidenceDelta([active], snapshot, false);
        expect(first).toEqual({work: [], validationOnlyPlans: new Set(), retained: snapshot.samples});
        const after = manifest([active], first.retained);
        expect(planEvidenceDelta([active], after, false)).toEqual(first);
        expect(projectEvidence(after, ['third']).samples[0].row.spec).toBe('third');
        expect(after.samples[0].row.spec).toBe('first');
    });

    it('schedules a new path only once, then completes its missing validation allocation once', () => {
        const first = job();
        const added = job('additional-5', ['preview'], [Area.Addition]);
        const initial = manifest([first], pair(first));
        const partial = planEvidenceDelta([first, added], initial, true);
        expect(partial.work).toEqual([added]);
        expect(partial.validationOnlyPlans.size).toBe(0);
        expect(added.pin.validationAttempted).toBe(false);
        const staged = manifest([first, added], [...partial.retained, ...pair(added)]);
        expect(planEvidenceDelta([first, added], staged, true).work).toEqual([]);
        const resumed = planEvidenceDelta([first, added], staged, false);
        expect(resumed.work).toEqual([added]);
        expect(resumed.validationOnlyPlans).toEqual(new Set([added.tuple.plan.hash]));
        expect(resumed.retained).toEqual(staged.samples);
        expect(added.pin.validationAttempted).toBe(true);
        const full = manifest([first, added], [...resumed.retained, ...pair(added, 'val')]);
        expect(planEvidenceDelta([first, added], full, false)).toEqual({
            work: [], validationOnlyPlans: new Set(), retained: full.samples
        });
    });

    it('resumes validation for an allocated link and completes non-allocated paths without rendering', () => {
        const owner = job('additional');
        const linked = job('additional-5', ['preview'], [Area.Addition]);
        owner.pin.validationAttempted = false;
        linked.pin.validationAttempted = false;
        const samples = pair(owner);
        link(samples[1], linked);
        const staged = manifest([owner, linked], samples);
        const resumed = planEvidenceDelta([owner, linked], staged, false);
        expect(resumed.work).toEqual([linked]);
        expect(resumed.validationOnlyPlans).toEqual(new Set([linked.tuple.plan.hash]));
        expect(resumed.retained).toEqual(samples);
        expect(owner.pin.validationAttempted).toBe(true);
        expect(linked.pin.validationAttempted).toBe(true);
        const exhausted = manifest([owner, linked], resumed.retained);
        expect(planEvidenceDelta([owner, linked], exhausted, false).work).toEqual([]);
    });

    it('invalidates changed render inputs, ownership and physical identities', () => {
        const source = job();
        const initial = manifest([source], pair(source));
        for (const changes of [{renderHash: 'edited'}, {spec: 'shared'}, {targetId: 'new-id'}]) {
            const edited = job();
            Object.assign(edited.pin, changes);
            expect(planEvidenceDelta([edited], initial, false)).toEqual({
                work: [edited], validationOnlyPlans: new Set(), retained: []
            });
        }
    });

    it('keeps retired review identities once while excluding all currently active records', () => {
        const [q, s] = pair(job());
        const history = [evidenceQaReference(q), evidenceQaReference(s)];
        const stale = {...history[0], validationCacheKey: 'earlier-checklist'};
        expect(historicalReviews([...history, stale, stale], [q])).toEqual([history[1], stale]);
        expect(evidenceQaReference(q)).toEqual({
            spec: q.row.spec, moduleName: q.row.generator, sampleKey: q.row.sample_key, validationCacheKey: q.qaKey
        });
    });
});
