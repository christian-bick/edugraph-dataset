import type {StandardKey, StandardsDimension, StandardsHierarchy, StandardsSelection} from '../types/standards.ts';
import {ccssHierarchy} from './ccss-hierarchy.ts';
import {kmkHierarchy, readKmkSource} from './kmk-source.ts';
import {readCanonicalStandardsTree} from './standards-source.ts';

type Adapter = (projectRoot: string) => StandardsHierarchy;
interface StandardRegistration {
    displayName: string;
    module: string;
    defaultDimension: StandardsDimension;
    dimensions: Partial<Record<StandardsDimension, Adapter>>;
}

/** Source availability is independent of spec discovery, isolation and union priority. */
export const standardsRegistry: Record<StandardKey, StandardRegistration> = {
    ccss: {
        displayName: 'Common Core State Standards',
        module: 'ccss',
        defaultDimension: 'content',
        dimensions: {content: root => ccssHierarchy(readCanonicalStandardsTree(root))}
    },
    kmk: {
        displayName: 'Bildungsstandards der KMK',
        module: 'kmk',
        defaultDimension: 'content',
        dimensions: {content: root => kmkHierarchy(readKmkSource(root))}
    }
};

export function readStandardsHierarchy(projectRoot: string, selection: Partial<StandardsSelection> = {}) {
    const standard = selection.standard ?? 'ccss';
    const entry = Object.hasOwn(standardsRegistry, standard) ? standardsRegistry[standard] : undefined;
    if (!entry) throw new Error(`Unsupported standard: ${standard}.`);
    const dimension = selection.dimension ?? entry.defaultDimension;
    if (!Object.hasOwn(entry.dimensions, dimension)) {
        throw new Error(`Unsupported standards selection: ${standard}/${dimension}.`);
    }
    return entry.dimensions[dimension]!(projectRoot);
}
