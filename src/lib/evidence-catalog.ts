import type {CompetencyTarget} from '../types/ml-engine.ts';
import {radixSortUtf8} from './content-identity.ts';
import {buildCompatibleModulePairIndex, createCapabilityHashCache, matchTargets, type MatchTuple} from './matching.ts';
import {loadGeneratorModelCatalog, loadViewModelCatalog} from './model-catalog.ts';
import {listSpecModules, listUnionSpecs, loadSpecMetadata, loadTargets, type SpecModuleMetadata} from './spec-catalog.ts';
import {loadMatchingTargets, normalizeTargetLabels} from './spec-validator.ts';

export interface EvidenceSpec extends SpecModuleMetadata {
    spec: string;
    /** All active requests in authored order, including aliases and unmatched targets. */
    targets: CompetencyTarget[];
    /** Only the first local representative of each normalized request enters matching. */
    tuples: MatchTuple[];
}

function validateSelection(names: readonly string[]): void {
    if (!names.length) throw new Error('Select at least one evidence spec.');
    const available = new Set(listSpecModules());
    for (const spec of names) {
        if (!available.delete(spec)) throw new Error(`Unknown or duplicate evidence spec "${spec}".`);
    }
}

/** Match current declarations independently of whether a dataset has ever been generated. */
export async function loadEvidenceCatalog(specNames?: readonly string[]): Promise<EvidenceSpec[]> {
    const names = specNames ?? await listUnionSpecs();
    validateSelection(names);

    // A stable metadata sort preserves UTF-8 name order for ties, regardless of CLI order.
    const specs = await Promise.all(radixSortUtf8(names).map(async spec => ({
        spec,
        ...await loadSpecMetadata(spec),
        representatives: await loadMatchingTargets(spec),
        targets: normalizeTargetLabels(await loadTargets(spec))
    })));
    specs.sort((a, b) => Number(a.isolated) - Number(b.isolated) || a.unionOrder - b.unionOrder);

    const [generators, views] = await Promise.all([loadGeneratorModelCatalog(), loadViewModelCatalog()]);
    const pairIndex = buildCompatibleModulePairIndex(generators, views);
    const hashes = createCapabilityHashCache();
    return specs.map(({representatives, ...spec}) => ({
        ...spec,
        tuples: matchTargets(representatives, generators, views, {pairIndex, hashes}).tuples
    }));
}
