/** One entry per public rendering, keyed by its split and split-relative path. */
export interface LensSupervisionRow {
    split: 'train' | 'validation';
    file_name: string;
    active_lens_ids: string[];
}

/** Public release-manifest binding. Both hashes cover exact UTF-8 file bytes. */
export interface LensSupervisionBinding {
    schemaVersion: 1;
    filename: 'lens-supervision.json';
    sha256: string;
    catalog: {filename: 'label-lenses.json'; sha256: string};
    evidenceSha256: string;
    policyHash: string;
}
