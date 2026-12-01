/** Presence activates supervision for one complete, owner-justified annotation family. */
export interface LabelLens {
    readonly id: string;
    /** Structural membership includes eligible specializations and constituents. */
    readonly root: string;
    readonly completeness: 'owner-contract';
}

/** Portable family declarations; these never impose cross-lens coverage requirements. */
export interface LabelLensCatalog {
    readonly version: 1;
    readonly lenses: readonly LabelLens[];
    readonly conflicts: readonly {
        readonly id: string;
        readonly lensId: string;
        readonly labels: readonly string[];
    }[];
}
