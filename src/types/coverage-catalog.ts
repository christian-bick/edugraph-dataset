import type {StandardsSelection} from './standards.ts';

export const COVERAGE_CATALOG_FILE = 'coverage-catalog.json';

export interface CoverageBundleRef extends StandardsSelection {
    displayName: string;
    core_input_key: string;
    version: string;
    tree: string;
    coverage: string;
    manifest: string;
}

export interface CoverageCatalog {
    schema_version: 1;
    channel: 'preview' | 'latest';
    generated_at: string;
    source_sha: string;
    source_ref: string;
    bundles: CoverageBundleRef[];
}

export function bundlePaths(standard: string, version: string) {
    const root = `bundles/${version}/`;
    return {
        tree: root + standard + '-tree.json',
        coverage: root + standard + '-coverage.json',
        manifest: root + 'coverage-manifest.json'
    };
}

/** Both readers restrict references to one immutable directory per advertised pair. */
export function parseCoverageCatalog(value: unknown, channel?: CoverageCatalog['channel']): CoverageCatalog {
    const catalog = value as CoverageCatalog;
    if (catalog?.schema_version !== 1) throw new Error(`Unsupported coverage catalog schema: ${catalog?.schema_version}.`);
    if (!['preview', 'latest'].includes(catalog.channel) || (channel && channel !== catalog.channel)) {
        throw new Error(`Unexpected coverage catalog channel: ${catalog.channel}.`);
    }
    if (!Array.isArray(catalog.bundles) || !catalog.bundles.length
        || ![catalog.generated_at, catalog.source_ref, catalog.source_sha].every(item => typeof item === 'string' && item.trim())) {
        throw new Error('Incomplete coverage catalog.');
    }
    const seen = new Set<string>();
    for (const bundle of catalog.bundles) {
        const {standard, dimension, version} = bundle;
        const paths = bundlePaths(standard, version);
        const pair = `${standard}/${dimension}`;
        if (!['ccss', 'kmk'].includes(standard) || !['content', 'processes'].includes(dimension)
            || typeof bundle.displayName !== 'string' || !bundle.displayName.trim()
            || !/^[a-f0-9]{64}$/.test(bundle.core_input_key) || !/^[a-f0-9]{64}$/.test(version)
            || bundle.tree !== paths.tree || bundle.coverage !== paths.coverage || bundle.manifest !== paths.manifest
            || seen.has(pair) || seen.has(version)) throw new Error(`Invalid or duplicate coverage bundle: ${pair}.`);
        seen.add(pair);
        seen.add(version);
    }
    return catalog;
}
