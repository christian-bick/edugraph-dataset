import type {AssetIndex} from './asset-index.ts';
import type {ContentDigest} from './content-identity.ts';
import {readSharedBundle} from './evidence-release.ts';

export interface AssetIndexBundle {
    index: AssetIndex;
    /** Pins a shared local projection to the exact evidence generation, including image-only changes. */
    evidenceId: string;
    /** Local source image paths keyed by `<split>/<file_name>`. */
    localAssets: Map<string, string>;
    /** Expected bytes for the same selected paths when publishing a shared local snapshot. */
    localDigests: ReadonlyMap<string, ContentDigest>;
}

export interface BuildAssetIndexBundleOptions {
    projectRoot: string;
    repository: string;
    revision: string;
    requireMergedUnion?: boolean;
    /** Explicit local refresh may inspect isolated consumers. */
    includeIsolatedForPreview?: boolean;
    specNames?: readonly string[];
}

export async function buildAssetIndexBundle(options: BuildAssetIndexBundleOptions): Promise<AssetIndexBundle> {
    return (await readSharedBundle(options)).bundle;
}
