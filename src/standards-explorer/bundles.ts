import {COVERAGE_CATALOG_FILE, parseCoverageCatalog} from '../types/coverage-catalog.ts';
import {assertHierarchy, type StandardsSelection} from '../types/standards.ts';
import type {CoverageData, DataView, ExplorerCoverageManifest, StandardsTreeData} from './types.ts';

export const pinSnapshot = (url: string, snapshot: string | null) =>
    snapshot ? url + '?snapshot=' + encodeURIComponent(snapshot) : url;

function request(url: string) {
    return fetch(url, import.meta.env.DEV ? {cache: 'no-store'} : undefined);
}

async function json<T>(url: string, response: Response): Promise<T> {
    if (!response.ok) throw new Error(`Request failed (${response.status}): ${url}`);
    return response.json();
}

export async function fetchJson<T>(url: string): Promise<T> {
    return json(url, await request(url));
}

export async function readCatalog(view: DataView, snapshot: string | null) {
    const url = pinSnapshot(`/coverage/${view}/${COVERAGE_CATALOG_FILE}`, snapshot);
    const response = await request(url);
    if (view === 'latest' && response.status === 404) return null;
    return parseCoverageCatalog(await json(url, response), view);
}

/** Only an uncatalogued release may use the original CCSS paths and manifest formats. */
export async function readBundle(
    {standard, dimension}: StandardsSelection, view: DataView, snapshot: string | null,
    catalog: Awaited<ReturnType<typeof readCatalog>>,
) {
    const ref = catalog?.bundles.find(item => item.standard === standard && item.dimension === dimension);
    if (!ref && (catalog || view !== 'latest' || standard !== 'ccss' || dimension !== 'content')) return null;
    const url = (file: string) => pinSnapshot(`/coverage/${view}/${file}`, snapshot);
    const [tree, coverage, manifest] = await Promise.all([
        fetchJson<StandardsTreeData>(url(ref?.tree ?? 'ccss-tree.json')),
        fetchJson<CoverageData>(url(ref?.coverage ?? 'ccss-coverage.json')),
        fetchJson<ExplorerCoverageManifest>(url(ref?.manifest ?? 'coverage-manifest.json')),
    ]);
    if (manifest.schema_version !== 4 && (catalog || manifest.schema_version !== 2)) {
        throw new Error(`Unsupported coverage schema: ${manifest.schema_version}`);
    }
    if (manifest.channel !== view) throw new Error(`Expected ${view} coverage data, received ${manifest.channel}.`);
    const selection = 'inputs' in manifest ? manifest.inputs.selection : undefined;
    const hierarchy = tree.hierarchy;
    if (!tree.tree || !tree.standardsMap || !coverage.coverage || !Array.isArray(coverage.tasks)
        || coverage.metadata?.generated_at !== manifest.generated_at
        || coverage.metadata.ontology_version !== manifest.ontology_version
        || (hierarchy && (hierarchy.standard !== standard || hierarchy.dimension !== dimension
            || !hierarchy.nodes?.[hierarchy.defaultRoot]))
        || (selection?.standard && selection.standard !== standard)
        || (selection?.dimension && selection.dimension !== dimension)
        || (catalog && (!hierarchy || !('inputs' in manifest) || selection?.standard !== standard
            || selection.dimension !== dimension || manifest.core_input_key !== ref?.core_input_key
            || manifest.source_ref !== catalog.source_ref || manifest.source_sha !== catalog.source_sha
            || manifest.generated_at !== catalog.generated_at))) {
        throw new Error(`Inconsistent ${standard}/${dimension} coverage snapshot.`);
    }
    if (hierarchy) {
        assertHierarchy(hierarchy);
        if (Object.entries(coverage.coverage).some(([id, row]) => !hierarchy.nodes[id]?.scored || row.id !== id)) {
            throw new Error('Invalid source ID in coverage snapshot.');
        }
    }
    const root = hierarchy?.defaultRoot;
    const activeGrade = hierarchy && root
        ? (standard === 'ccss' ? hierarchy.nodes[root].description : root)
        : Object.keys(tree.tree)[0];
    return {standardsMap: tree.standardsMap, gradesTree: tree.tree, activeGrade,
        hierarchy: hierarchy ?? null, coverageData: coverage, coverageManifest: manifest};
}
