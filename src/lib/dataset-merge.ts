import {finalAnnotationIssues} from './final-annotations.ts';
import type {MetadataRow} from './dataset-metadata.ts';
export type {MetadataRow} from './dataset-metadata.ts';

/** Stable, training-facing metadata written into the released union dataset. */
export interface PublishedMetadataRow {
    file_name: string;
    labels: string[];
    solution: boolean;
}

/** Projects an operational standard row onto the compact public schema. */
export function toPublishedMetadataRow(row: MetadataRow): PublishedMetadataRow {
    if (!Array.isArray(row.labels) || !row.labels.every(label => typeof label === 'string')) {
        throw new Error(`Cannot publish metadata without string labels: ${row.sample_key}.`);
    }
    if (row.mode !== 'question' && row.mode !== 'solution') {
        throw new Error(`Cannot publish metadata with unknown mode "${row.mode}": ${row.sample_key}.`);
    }
    const issues = finalAnnotationIssues(row.labels.map(label =>
        label.includes('://') ? label : `http://edugraph.io/edu/${label}`));
    if (issues.length) throw new Error(`Cannot publish noncanonical annotations for ${row.sample_key}: ${issues.join(' ')}`);
    return {
        file_name: row.file_name,
        labels: [...row.labels],
        solution: row.mode === 'solution',
    };
}

export function rowTaskFingerprint(row: MetadataRow): string {
    return row.task_fingerprint;
}

/** Identity of the exercise a row belongs to, ignoring its mode. */
export function exerciseKey(row: MetadataRow): string {
    return [row.target_id, row.generator, row.view, row.instance].join('#');
}
