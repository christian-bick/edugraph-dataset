import {Ability, Area} from 'edugraph-ts/generated';
import {describe, expect, it} from 'vitest';
import {planCompatibility} from './compatibility.ts';
import type {EvidenceSpec} from './evidence-catalog.ts';
import type {MatchTuple} from './matching.ts';
import {planSharedEvidence} from './shared-evidence.ts';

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

describe('planning shared evidence', () => {
    it('keeps every authored ID and coalesces equal requests across three specs', () => {
        const source = match('original', [Area.Addition, Ability.ProcedureExecution]);
        const duplicate = match('other', [...source.target.labels].reverse());
        const first = catalog('a', [source]);
        first.targets.push({...source.target, id: 'also-requested'});
        const specs = [first, catalog('b', [duplicate]), catalog('c', [duplicate], true)];
        const plan = planSharedEvidence(specs);
        expect(plan.paths).toMatchObject([{consumers: [
            {spec: 'a', targetIds: ['original', 'also-requested']},
            {spec: 'b', targetIds: ['other']},
            {spec: 'c', targetIds: ['other'], isolated: true}
        ]}]);
        expect(plan.unmatched).toEqual([]);
    });

    it('separates different requests, matching paths and unmatched targets even with identical IDs', () => {
        const original = match('same~aaaa');
        const other = match('same~aaaa', [Area.Addition, Ability.ProcedureExecution]);
        const extra = match('same~aaaa', original.target.labels, 'explain');
        const first = catalog('a', [original]);
        first.tuples.push(extra);
        first.targets.push({id: 'unknown', labels: [Area.Subtraction]});
        const result = planSharedEvidence([first, catalog('b', [other])]);
        expect(result.unmatched).toEqual([{spec: 'a', targetIds: ['unknown']}]);
        expect(result.paths.map(p => [p.labels, p.view])).toEqual([
            [original.target.labels, 'solve'], [original.target.labels, 'explain'], [other.target.labels, 'solve']
        ]);
    });

    it('refuses mismatched catalog representatives', () => {
        const entry = catalog('a', [match('target')]);
        entry.targets = [];
        expect(() => planSharedEvidence([entry])).toThrow(/Invalid representative/);
    });
});
