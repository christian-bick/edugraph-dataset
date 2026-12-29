import {Ability, Area} from 'edugraph-ts/generated';
import {describe, expect, it} from 'vitest';
import {planCompatibility, sampleGenerationPlan} from './compatibility.ts';
import type {EvidenceSpec} from './evidence-catalog.ts';
import {computeSampleKey, computeSampleSeed, type SampleMode, type SampleSplit} from './generation.ts';
import type {MatchTuple} from './matching.ts';
import {type EvidenceSample, planSharedEvidence, projectSharedEvidence} from './shared-evidence.ts';

function match(id: string, labels: string[] = [Area.Addition], viewId = 'solve', viewLabels: string[] = [], inputHash?: string): MatchTuple {
    const generatorId = 'operations';
    const result = planCompatibility({
        identity: {targetId: id, generatorId, viewId}, targetLabels: labels,
        generatorLabels: [Area.Addition, Ability.ProcedureExecution], viewLabels, fields: [], inputHash
    });
    if (!result.supported) throw new Error(result.reason);
    return {target: {id, labels}, generatorId, viewId, plan: result.plan};
}

function catalog(spec: string, tuples: MatchTuple[], isolated = false): EvidenceSpec {
    return {spec, unionOrder: 100, targets: tuples.map(tuple => tuple.target), tuples, isolated};
}

function pair(spec: string, tuple: MatchTuple, split: SampleSplit = 'train', instance = 0): EvidenceSample[] {
    const {plan, generatorId, viewId, target} = tuple;
    return (['question', 'solution'] as SampleMode[]).map(mode => {
        const key = computeSampleKey({targetId: target.id, generatorId, viewId, instanceIdx: instance, split, mode});
        return {split, row: {
            spec, target_id: target.id, generator: generatorId, view: viewId, mode, instance,
            sample_key: key, file_name: key + '.png', content_fingerprint: key, task_fingerprint: key,
            labels: [...target.labels], generation_plan: plan, generation_plan_hash: plan.hash,
            generation_replay: {version: 1, sampleKey: key, attempt: 1, seed: computeSampleSeed(key, 1),
                selection: sampleGenerationPlan(plan, () => 0)}
        }};
    });
}

function link(sample: EvidenceSample, {plan}: MatchTuple) {
    sample.row.target_associations = [{
        spec: sample.row.spec, target_id: plan.identity.targetId,
        generation_plan: plan, generation_plan_hash: plan.hash, selection: sampleGenerationPlan(plan, () => 0)
    }];
}

describe('planning shared evidence', () => {
    it('keeps every authored ID and original samples across three specs, independent of consumer draws', () => {
        const source = match('original', [Area.Addition, Ability.ProcedureExecution]);
        const duplicate = match('other', [...source.target.labels].reverse());
        const first = catalog('a', [source]);
        first.targets.push({...source.target, id: 'also-requested'});
        const specs = [first, catalog('b', [duplicate]), catalog('c', [duplicate], true)];
        const baseline = [...pair('a', source), ...pair('a', source, 'val')];
        const available = [...pair('b', duplicate), ...baseline];
        const before = structuredClone(available);
        const plan = planSharedEvidence(specs, available);
        expect(plan.requests.size).toBe(1);
        expect(plan.paths).toMatchObject([{status: 'adopt', consumers: [
            {spec: 'a', targetIds: ['original', 'also-requested']},
            {spec: 'b', targetIds: ['other']},
            {spec: 'c', targetIds: ['other']}
        ]}]);
        expect(plan.samples).toEqual(baseline);
        const projected = projectSharedEvidence(plan);
        expect(projected.map(s => s.row.sample_key)).toEqual(baseline.map(s => s.row.sample_key));
        for (const {row} of projected) {
            expect(row.target_associations).toMatchObject([
                {spec: 'b', target_id: 'other', selection: {planHash: duplicate.plan.hash}},
                {spec: 'c', target_id: 'other', selection: {planHash: duplicate.plan.hash}}
            ]);
        }
        expect(planSharedEvidence(specs, baseline)).toEqual(plan);
        expect(available).toEqual(before);
    });

    it('separates different requests, matching paths and unmatched targets even with identical IDs', () => {
        const original = match('same~aaaa');
        const other = match('same~aaaa', [Area.Addition, Ability.ProcedureExecution]);
        const extra = match('same~aaaa', original.target.labels, 'explain');
        const first = catalog('a', [original]);
        first.tuples.push(extra);
        first.targets.push({id: 'unknown', labels: [Area.Subtraction]});
        const rows = pair('a', original);
        for (const {row} of rows) row.labels = ['Addition', 'ProcedureExecution'];
        const result = planSharedEvidence([first, catalog('b', [other])], rows);
        expect(result.requests.size).toBe(3);
        expect(result.unmatched).toEqual([{spec: 'a', targetIds: ['unknown']}]);
        expect(result.paths.map(p => p.status)).toEqual(['adopt', 'missing', 'missing']);
        expect(result.samples).toEqual(rows);
        expect(projectSharedEvidence(result)).toHaveLength(2);
    });

    it('never promotes an isolated owner into production, even when the eligible snapshot is absent', () => {
        const m = match('target');
        const rows = pair('preview', m);
        const preview = catalog('preview', [m], true);
        const result = planSharedEvidence([preview, catalog('eligible', [m])], rows);
        expect(result.paths[0].status).toBe('missing');
        expect(result.samples).toHaveLength(0);
        expect(planSharedEvidence([preview], rows).samples).toEqual(rows);
    });

    it('does not import foreign associations and counts a historical self-reference only once', () => {
        const original = match('original');
        const rows = pair('a', original);
        link(rows[0], original);
        rows[1].row.target_associations = [{spec: 'foreign', target_id: 'another'}];
        const plan = planSharedEvidence([catalog('a', [original]), catalog('b', [match('other')])], rows);
        expect(plan.paths[0].links).toEqual([rows[0]]);
        expect(projectSharedEvidence(plan).map(s => s.row.target_associations?.map(a => a.spec))).toEqual([['b'], ['b']]);
    });

    it('preserves a historical link only on its recorded mode and checks its receipt and physical owner', () => {
        const original = match('full', [Area.Addition, Ability.ProcedureExecution]);
        const secondary = match('secondary');
        const rows = pair('a', original);
        link(rows[1], secondary);
        const specs = [catalog('a', [original, secondary])];
        const plan = planSharedEvidence(specs, rows);
        expect(plan.paths[1]).toMatchObject({status: 'linked', samples: [], links: [rows[1]]});
        expect(plan.samples).toEqual(rows);
        expect(projectSharedEvidence(plan).map(s => s.row.target_associations?.length)).toEqual([0, 1]);
        expect(planSharedEvidence([catalog('a', [secondary])], rows).paths[0].issues[0]).toMatch(/no retained/);
        rows[1].row.target_associations![0].generation_plan_hash = 'invalid';
        expect(planSharedEvidence(specs, rows).paths[1].issues[0]).toMatch(/association disagrees/);
    });

    it('checks secondary links even when the linked request also has a complete direct pair', () => {
        const full = match('original', [Area.Addition, Ability.ProcedureExecution]);
        const direct = match('secondary');
        const rows = [...pair('a', full), ...pair('a', direct)];
        link(rows[0], direct);
        const specs = [catalog('a', [full, direct]), catalog('b', [match('alias')])];
        const plan = planSharedEvidence(specs, rows);
        expect(plan.paths[1]).toMatchObject({status: 'adopt', samples: rows.slice(2), links: [rows[0]]});
        expect(projectSharedEvidence(plan).map(s => s.row.target_associations?.length)).toEqual([2, 0, 1, 1]);
        const stored = rows[0].row.target_associations![0];
        stored.generation_plan = match('secondary', [Area.Addition], 'solve', [], 'old').plan;
        expect(planSharedEvidence(specs, rows).paths[1].issues[0]).toMatch(/current source/);
        stored.generation_plan = {...direct.plan, targetLabels: []};
        expect(planSharedEvidence(specs, rows).paths[1].status).toBe('incompatible');
    });

    it('rejects a stale source or incompatible consumer even on an exact label match', () => {
        const original = match('first');
        const other = match('second', original.target.labels, 'solve', [Ability.ProcedureExecution]);
        const rows = pair('a', original);
        const specs = [catalog('a', [original]), catalog('b', [other], true)];
        const result = planSharedEvidence(specs, rows);
        expect(result.paths[0].rejected).toEqual(['b']);
        expect(result.samples).toEqual(rows);
        expect(projectSharedEvidence(result).every(s => !s.row.target_associations?.length)).toBe(true);
        const stale = match('first', original.target.labels, 'solve', [Ability.ProcedureExecution]);
        expect(planSharedEvidence([catalog('a', [stale])], rows).paths[0].issues[0]).toContain('current source');
    });

    it('reports absent or duplicate modes by split and instance, and refuses broken replay or annotations', () => {
        const original = match('target');
        const specs = [catalog('a', [original])];
        const [q, s] = pair('a', original);
        const inspect = (samples: EvidenceSample[]) => planSharedEvidence(specs, samples).paths[0].issues.join(' ');
        expect(inspect(pair('a', original, 'val'))).toMatch(/Missing training/);
        expect(inspect([q, pair('a', original, 'train', 1)[1]])).toMatch(/Incomplete/);
        expect(inspect([q, q, s])).toMatch(/Duplicate/);
        expect(inspect([q, {...s, split: 'val'}])).toMatch(/identity/);
        delete s.row.labels;
        expect(inspect([q, s])).toMatch(/Published labels/);
        delete s.row.generation_replay;
        expect(inspect([q, s])).toMatch(/no generation plan/);
    });

    it('refuses mismatched catalog representatives', () => {
        const entry = catalog('a', [match('target')]);
        entry.targets = [];
        expect(() => planSharedEvidence([entry], [])).toThrow(/Invalid representative/);
    });
});
