import {fileURLToPath} from 'node:url';
import {buildAssetIndex, missingTargetAssetEvidence, targetLookupKey} from '../lib/asset-index.ts';
import {parseCliArgs} from '../lib/cli.ts';
import type {MetadataRow} from '../lib/dataset-metadata.ts';
import {datasetDirForSpec, datasetOutDir} from '../lib/dataset-paths.ts';
import {readDatasetSnapshot} from '../lib/dataset-store.ts';
import {loadEvidenceCatalog} from '../lib/evidence-catalog.ts';
import {inspectEvidenceImages} from '../lib/evidence-inspection.ts';
import {type EvidenceDecision, type EvidenceSample, planSharedEvidence, projectSharedEvidence} from '../lib/shared-evidence.ts';

function describeSample({split, row}: EvidenceSample) {
    return {spec: row.spec, split, mode: row.mode, sampleKey: row.sample_key};
}

function describePath({labels, generator, view, consumers, status, samples, links, issues, rejected}: EvidenceDecision) {
    return {
        labels, generator, view, status, issues, rejected,
        consumers: consumers.map(({spec, targetIds, plan}) => ({spec, targetIds, planHash: plan.hash})),
        evidence: samples.map(describeSample),
        historicalLinks: links.map(describeSample)
    };
}

function counts(samples: EvidenceSample[]) {
    const train = samples.filter(sample => sample.split === 'train').length;
    return {train, validation: samples.length - train, total: samples.length};
}

async function main() {
    const args = parseCliArgs(process.argv.slice(2), {
        command: 'npx vite-node -c vite.node.config.js src/scripts/report-shared-evidence.ts',
        values: ['spec', 'from'],
        flags: ['inspect-images', 'details']
    });
    const specs = await loadEvidenceCatalog(args.value('spec')?.split(','));
    const sources = args.value('from')?.split(',') ?? specs.map(s => s.spec);
    const root = fileURLToPath(new URL('../..', import.meta.url));
    const snapshots = new Map(sources.map(spec => {
        if (!specs.some(s => s.spec === spec) || sources.indexOf(spec) !== sources.lastIndexOf(spec)) {
            throw new Error(`Unknown or duplicate source "${spec}". Choose a subset of the selected specs.`);
        }
        const snapshot = readDatasetSnapshot(datasetOutDir(root, datasetDirForSpec(spec)));
        if (args.value('from') && !snapshot.generationId) throw new Error(`Missing requested snapshot for ${spec}.`);
        return [spec, snapshot];
    }));
    const available: EvidenceSample[] = [];
    for (const [spec, snapshot] of snapshots) {
        if (!snapshot.generationId) continue;
        for (const split of ['train', 'val'] as const) {
            for (const row of snapshot.rows(split) as MetadataRow[]) {
                if (row.spec !== spec) throw new Error(`Unexpected source for ${spec}:${row.sample_key}.`);
                available.push({row, split});
            }
        }
    }

    const plan = planSharedEvidence(specs, available);
    const {requests, unmatched, paths, samples} = plan;
    const projected = projectSharedEvidence(plan);
    const index = buildAssetIndex({
        rows: projected.map(({split, row}) => ({split: split === 'train' ? 'train' : 'validation', row})),
        targetLabels: new Map(specs.flatMap(({spec, targets}) => targets.map(target =>
            [targetLookupKey(spec, target.id), target.labels] as const))),
        repository: 'local', revision: 'shared-evidence-preview'
    });
    const permutations = [...requests.values()];
    const bySpec = specs.map(({spec, targets, isolated, tuples}) => {
        const requested = permutations.filter(group => group.some(r => r.spec === spec));
        const matched = paths.filter(path => path.consumers.some(c => c.spec === spec));
        const shared = matched.filter(path => path.status === 'adopt' && !path.rejected.includes(spec)
            && path.samples[0].row.spec !== spec);
        return {
            spec, isolated, snapshot: snapshots.get(spec)?.generationId ?? null,
            authored: targets.length, permutations: requested.length,
            missingFromIndex: missingTargetAssetEvidence(index, targets).map(t => t.targetId),
            sharedPermutations: requested.filter(group => group.length > 1).length,
            matches: tuples.length, reusedPaths: shared.length,
            reusedImages: counts(shared.flatMap(path => path.samples)),
            offered: counts(available.filter(s => s.row.spec === spec)),
            retained: counts(samples.filter(s => s.row.spec === spec))
        };
    });
    console.log(JSON.stringify({
        scope: 'Read-only match and replay preview. Separate source freshness and strict QA audits required.',
        bySpec, permutations: requests.size, indexed: index.label_sets.length, unmatched,
        historicalLinks: paths.reduce((total, path) => total + path.links.length, 0),
        selfReferences: paths.reduce((total, path) => total + path.links.filter(s => path.samples.includes(s)).length, 0),
        rejectedConsumers: paths.reduce((total, path) => total + path.rejected.length, 0),
        crossSpecLinks: projected.reduce((total, {row}) =>
            total + (row.target_associations ?? []).filter(a => a.spec !== row.spec).length, 0),
        paths: Object.fromEntries(['adopt', 'linked', 'missing', 'incompatible'].map(status =>
            [status, paths.filter(p => p.status === status).length])),
        physical: counts(samples),
        inspection: args.flag('inspect-images') ? inspectEvidenceImages(samples, snapshots) : undefined,
        decisions: paths.filter(path => args.flag('details') || path.status === 'missing' || path.issues.length)
            .map(describePath)
    }, null, 2));
}

main().catch(error => {
    console.error(error);
    process.exitCode = 1;
});
