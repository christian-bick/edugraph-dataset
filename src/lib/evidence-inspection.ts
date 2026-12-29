import {auditDatasetImageSamples, type ImageAuditSample} from './dataset-image-audit.ts';
import {type MetadataRow, toPublishedMetadataRow} from './dataset-merge.ts';
import type {DatasetSnapshot} from './dataset-store.ts';
import {type SampleSplit, SPLIT_DIRS} from './generation.ts';
import {findCrossSplitLeaks, findWithinSplitRedundancy} from './split-report.ts';

/** Inspect selected physical rows across owners, including independently drawn solutions. */
export function inspectEvidenceImages(
    samples: readonly {row: MetadataRow; split: SampleSplit}[],
    snapshots: ReadonlyMap<string, DatasetSnapshot>
) {
    const images: ImageAuditSample[] = [];
    const referenceIssues: string[] = [];
    const rows: Record<SampleSplit, MetadataRow[]> = {train: [], val: []};
    for (const {row, split} of samples) {
        // The split report identifies exercises by target ID within one spec.
        // Qualify diagnostic IDs only, leaving physical sample keys intact for lookups.
        rows[split].push({...row, target_id: `${row.spec}:${row.target_id}`, sample_key: `${row.spec}:${row.sample_key}`});
        const path = `${row.spec}/${SPLIT_DIRS[split]}/${row.file_name}`;
        try {
            const snapshot = snapshots.get(row.spec);
            if (!snapshot) throw new Error('Missing source snapshot.');
            const {labels, solution} = toPublishedMetadataRow(row);
            images.push({
                path, split, labels, solution,
                imagePath: snapshot.imagePath(split, row.sample_key),
                expectedImage: snapshot.imageIdentity(split, row.sample_key)
            });
        } catch (error) {
            referenceIssues.push(`${path}: ${error instanceof Error ? error.message : String(error)}`);
        }
    }

    const audit = auditDatasetImageSamples(images);
    const byteIssues = [...referenceIssues, ...audit.issues];
    const crossSplitLeaks = findCrossSplitLeaks(rows.train, rows.val);
    const redundancies = [
        ...findWithinSplitRedundancy(rows.train, SPLIT_DIRS.train),
        ...findWithinSplitRedundancy(rows.val, SPLIT_DIRS.val)
    ];
    return {
        checked: audit.checked,
        bytesRead: audit.bytesRead,
        duplicateGroups: audit.duplicates.length,
        byteIssueCount: byteIssues.length, byteIssues,
        byteWarningCount: audit.warnings.length, byteWarnings: audit.warnings,
        crossSplitLeakCount: crossSplitLeaks.length, crossSplitLeaks,
        redundancyCount: redundancies.length, redundancies
    };
}
