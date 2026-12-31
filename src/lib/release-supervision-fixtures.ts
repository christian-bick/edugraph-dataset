import {Ability} from 'edugraph-ts/generated';
import {createGenerationSelectionReceipt, planCompatibility} from './compatibility.ts';
import {computeSampleKey, computeSampleSeed} from './generation.ts';

/** Issue a real receipt for an invariant-only selection, without generating a draw. */
export function releaseReplay(targetId: string, generatorId: string, viewId: string, area: string, split: 'train' | 'val') {
    const mode = split === 'train' ? 'question' : 'solution';
    const identity = {targetId, generatorId, viewId};
    const match = planCompatibility({identity, targetLabels: [area], generatorLabels: [area],
        viewLabels: [Ability.ProcedureExecution], fields: []});
    if (!match.supported) throw new Error(match.reason);
    const sampleKey = computeSampleKey({...identity, mode, split, instanceIdx: 0});
    const selection = createGenerationSelectionReceipt(match.plan, []);
    return {
        sample_key: sampleKey, resolved_areas: [area],
        generation_plan: match.plan, generation_plan_hash: match.plan.hash,
        generation_replay: {version: 1 as const, sampleKey, attempt: 1, seed: computeSampleSeed(sampleKey, 1), selection}
    };
}
