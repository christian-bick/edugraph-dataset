import {appendFileSync, copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {dirname, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import {planCompatibility, sampleGenerationPlan} from './compatibility.ts';
import {digestContent} from './content-identity.ts';
import {type EvidenceQaInput, evidenceQaKeys, type EvidenceQaOptions, verifyEvidenceQa} from './evidence-qa.ts';
import {evidenceRoot, publishEvidenceStore} from './evidence-store.ts';
import {computeSampleSeed} from './generation.ts';
import {buildVqaValidationContext} from './vqa-cache.ts';
import {resolveViewChecklistPaths} from './vqa-evaluator.ts';
import {VQA_GENERAL_CHECK_NAMES, vqaSystemInstructionPath} from './vqa-policy.ts';

const complete = vi.fn();
vi.mock('@google/genai', () => ({
    ThinkingLevel: {LOW: 'LOW', HIGH: 'HIGH'},
    GoogleGenAI: class {
        models = {generateContent: complete};
    }
}));

let root: string;
const views = () => resolve(root, 'src/visuals/views');
const checklist = () => resolve(views(), 'explain/checklist.md');
const cache = (owner = 'shared') => resolve(root, 'cache/vqa-validation', 'dataset-' + owner, 'numbers.jsonl');
const imagePath = (hash: string) => resolve(root, hash + '.png');
const reply = (pass: boolean) => ({text: JSON.stringify({
    pass, reasoning: pass ? '' : 'needs review',
    label_checks: [{label: 'Addition', verdict: 'defendable', evidence: 'equation'}],
    general_checks: Object.fromEntries(VQA_GENERAL_CHECK_NAMES.map(name => [name, true]))
})});

beforeEach(() => {
    vi.stubEnv('GEMINI_API_KEY', 'unit-test-no-network');
    complete.mockReset().mockResolvedValue(reply(true));
    const scratch = fileURLToPath(new URL('../../temp/phase3b/', import.meta.url));
    mkdirSync(scratch, {recursive: true});
    root = mkdtempSync(resolve(scratch, 'qa-'));
    mkdirSync(dirname(vqaSystemInstructionPath(root)), {recursive: true});
    copyFileSync(vqaSystemInstructionPath(), vqaSystemInstructionPath(root));
    mkdirSync(dirname(checklist()), {recursive: true});
    writeFileSync(resolve(views(), 'checklist.md'), 'global criteria');
    writeFileSync(resolve(views(), 'explain/spec.ts'), '');
    writeFileSync(checklist(), 'leaf criteria\n');
});

afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
    rmSync(root, {recursive: true, force: true});
});

function sample(targetId = 'draw', spec = 'shared', content = targetId): EvidenceQaInput {
    const sampleKey = targetId + '#numbers#explain#train#question#inst:0';
    const result = planCompatibility({
        identity: {targetId, generatorId: 'numbers', viewId: 'explain'},
        targetLabels: [], generatorLabels: [], viewLabels: [], fields: []
    });
    if (!result.supported) throw new Error(result.reason);
    const image = digestContent(content);
    writeFileSync(imagePath(image.sha256), content);
    return {
        image, split: 'train',
        row: {
            sample_key: sampleKey, target_id: targetId, generator: 'numbers', view: 'explain', mode: 'question',
            instance: 0, spec, labels: ['Addition'], file_name: targetId + '.png',
            content_fingerprint: content, task_fingerprint: content, generation_plan: result.plan,
            generation_replay: {version: 1, sampleKey, attempt: 1, seed: computeSampleSeed(sampleKey, 1),
                selection: sampleGenerationPlan(result.plan, () => 0)}
        }
    };
}

async function options(...samples: EvidenceQaInput[]): Promise<EvidenceQaOptions> {
    const keys = await evidenceQaKeys(root, samples);
    return {projectRoot: root, imagePath, historical: [], samples: samples.map((s, i) => ({...s, qaKey: keys[i]}))};
}

describe('shared evidence QA', () => {
    it('never sends or saves a stale live selection when the active pin changes', async () => {
        const store = evidenceRoot(root);
        const first = publishEvidenceStore(store, null, {revision: 1});
        const plan = {...await options(sample()), live: true, evidenceId: first.id};
        let current = first.id;
        complete.mockImplementationOnce(async () => {
            current = publishEvidenceStore(store, first.id, {revision: 2}).id;
            return reply(true);
        });
        await expect(verifyEvidenceQa(plan)).rejects.toThrow('Replan');
        expect(existsSync(cache())).toBe(false);
        await expect(verifyEvidenceQa(plan)).rejects.toThrow('Replan');
        expect(complete).toHaveBeenCalledOnce();
        await verifyEvidenceQa({...plan, evidenceId: current});
        expect(existsSync(cache())).toBe(true);
        expect(complete).toHaveBeenCalledTimes(2);
    });
    it('derives the established validation identity, independent of sample provenance', async () => {
        const input = sample();
        const {samples} = await options(input, sample('other', 'owner', 'draw'));
        const expected = buildVqaValidationContext(
            input.image.sha256, resolveViewChecklistPaths(views(), 'explain'), ['Addition']
        ).validationCacheKey;
        expect(samples.map(s => s.qaKey)).toEqual([expected, expected]);
        writeFileSync(checklist(), 'leaf criteria\r\n');
        expect(await evidenceQaKeys(root, [input])).toEqual([expected]);
        writeFileSync(checklist(), 'new criterion');
        expect(await evidenceQaKeys(root, [input])).not.toEqual([expected]);
        await expect(verifyEvidenceQa({projectRoot: root, imagePath, historical: [], samples, live: true}))
            .rejects.toThrow('Stale shared VQA reference');
        expect(complete).not.toHaveBeenCalled();
    });

    it('checks original owner caches offline, including retired records, without writing or creating aliases', async () => {
        const plan = await options(sample('a', 'owner'), sample('b', 'owner'), sample('c', 'later'));
        await expect(verifyEvidenceQa(plan)).rejects.toThrow('missing');
        expect(existsSync(cache('owner'))).toBe(false);
        await verifyEvidenceQa({...plan, live: true});
        expect(complete).toHaveBeenCalledTimes(3);
        const before = readFileSync(cache('owner'));
        const [active, retired, later] = plan.samples;
        const reduced = {...plan, samples: [active, later]};
        await expect(verifyEvidenceQa(reduced)).rejects.toThrow('stale');
        const historical = [{spec: 'owner', moduleName: 'numbers', sampleKey: retired.row.sample_key,
            validationCacheKey: retired.qaKey}];
        await verifyEvidenceQa({...reduced, historical, imagePath: () => { throw new Error('unexpected live read'); }});
        await verifyEvidenceQa({...reduced, historical, live: true});
        expect(readFileSync(cache('owner'))).toEqual(before);
        expect(existsSync(cache())).toBe(false);
        expect(complete).toHaveBeenCalledTimes(3);
        await expect(verifyEvidenceQa({...reduced, historical: [...historical, {...historical[0], validationCacheKey: 'missing'}],
            live: true})).rejects.toThrow('missing');
        await verifyEvidenceQa({...reduced, historical, consumers: ['alias']});
        mkdirSync(dirname(cache('alias')), {recursive: true});
        copyFileSync(cache('owner'), cache('alias'));
        await expect(verifyEvidenceQa({...reduced, historical, consumers: ['alias']})).rejects.toThrow('obsolete-module');
        mkdirSync(dirname(cache()), {recursive: true});
        copyFileSync(cache('owner'), cache());
        await expect(verifyEvidenceQa({...reduced, historical})).rejects.toThrow('obsolete-module');
        expect(complete).toHaveBeenCalledTimes(3);
    });

    it('deduplicates jobs per cache key and limits explicit refreshes to selected rows', async () => {
        const plan = await options(sample(), sample('same-bytes', 'shared', 'draw'), sample('different'));
        await verifyEvidenceQa({...plan, live: true, concurrency: 2});
        expect(complete).toHaveBeenCalledTimes(2);
        vi.spyOn(console, 'log').mockImplementation(() => {});
        await verifyEvidenceQa({...plan, live: true, force: true, logPrompt: true,
            selected: sample => sample.row.target_id === 'different'});
        expect(complete).toHaveBeenCalledTimes(3);
        expect(readFileSync(cache(), 'utf8').trim().split('\n')).toHaveLength(2);
        await verifyEvidenceQa({...plan, live: true, force: true, selected: s => s.qaKey === plan.samples[0].qaKey});
        expect(complete).toHaveBeenCalledTimes(4);
        expect(readFileSync(cache(), 'utf8').trim().split('\n')).toHaveLength(2);
        await verifyEvidenceQa(plan);
    });

    it('refreshes only changed contexts while retaining history and aborts on malformed records', async () => {
        const plan = await options(sample());
        await verifyEvidenceQa({...plan, live: true});
        const [previous] = plan.samples;
        writeFileSync(checklist(), 'revised');
        const next = await options(previous);
        next.historical = [{spec: 'shared', moduleName: 'numbers', sampleKey: previous.row.sample_key,
            validationCacheKey: previous.qaKey}];
        await verifyEvidenceQa({...next, live: true});
        expect(complete).toHaveBeenCalledTimes(2);
        appendFileSync(cache(), '{malformed\n');
        await expect(verifyEvidenceQa({...next, live: true, force: true})).rejects.toThrow('malformed');
        expect(complete).toHaveBeenCalledTimes(2);
    });

    it('retains failed reviews and delegates a requested retry to the existing two-stage evaluator', async () => {
        const plan = await options(sample());
        complete.mockResolvedValueOnce(reply(false)).mockResolvedValueOnce(reply(false));
        await expect(verifyEvidenceQa({...plan, live: true})).rejects.toThrow('failing');
        await expect(verifyEvidenceQa({...plan, live: true})).rejects.toThrow('failing');
        expect(complete).toHaveBeenCalledTimes(2);
        await verifyEvidenceQa({...plan, live: true, retryFailed: true});
        expect(complete).toHaveBeenCalledTimes(3);
    });

    it('uses the consumer scope for explicit live requests while strict audit checks the whole pool', async () => {
        const plan = await options(sample('first'), sample('second'));
        const first = (s: EvidenceQaInput) => s.row.target_id === 'first';
        await verifyEvidenceQa({...plan, live: true, selected: first});
        expect(complete).toHaveBeenCalledTimes(1);
        await expect(verifyEvidenceQa(plan)).rejects.toThrow('missing');
        complete.mockResolvedValueOnce(reply(false)).mockResolvedValueOnce(reply(false));
        await expect(verifyEvidenceQa({...plan, live: true, selected: s => !first(s)})).rejects.toThrow('failing');
        await expect(verifyEvidenceQa(plan)).rejects.toThrow('failing');
    });

    it('rejects invalid inputs, cache path traversal and byte changes before live requests', async () => {
        const plan = await options(sample());
        await expect(verifyEvidenceQa({...plan, samples: []})).rejects.toThrow('No physical');
        await expect(verifyEvidenceQa({...plan, live: true, concurrency: 0})).rejects.toThrow('concurrency');
        await expect(verifyEvidenceQa({...plan, historical: [{moduleName: '../escape', spec: 'owner',
            sampleKey: 'key', validationCacheKey: 'key'}]})).rejects.toThrow('Invalid VQA cache');
        writeFileSync(imagePath(plan.samples[0].image.sha256), 'changed');
        await expect(verifyEvidenceQa({...plan, live: true})).rejects.toThrow('integrity');
        delete plan.samples[0].row.labels;
        await expect(verifyEvidenceQa(plan)).rejects.toThrow('Missing VQA labels');
        expect(complete).not.toHaveBeenCalled();
    });

    it('surfaces missing credentials instead of accepting an unjudged sample', async () => {
        vi.stubEnv('GEMINI_API_KEY', '');
        await expect(verifyEvidenceQa({...await options(sample()), live: true})).rejects.toThrow('GEMINI_API_KEY');
        expect(existsSync(cache())).toBe(false);
        expect(complete).not.toHaveBeenCalled();
    });

    it('can resume a rejected first pass when the independent second call fails', async () => {
        const plan = await options(sample());
        complete.mockResolvedValueOnce(reply(false)).mockRejectedValueOnce(new Error('interrupted'));
        await expect(verifyEvidenceQa({...plan, live: true})).rejects.toThrow('interrupted');
        await expect(verifyEvidenceQa(plan)).rejects.toThrow('failing');
        await verifyEvidenceQa({...plan, live: true});
        expect(complete).toHaveBeenCalledTimes(3);
        await verifyEvidenceQa(plan);
    });
});
