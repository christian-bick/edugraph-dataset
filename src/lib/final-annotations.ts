import {Area} from 'edugraph-ts/generated';
import {getCapabilityAncestors} from './ontology.ts';

const areaLabels = new Set<string>(Object.values(Area));

/** Preserve only explicit resolved Area claims, including ancestors removed from final labels. */
export function resolvedAnnotationAreas(labels: readonly string[]): string[] {
    return [...new Set(labels.filter(label => areaLabels.has(label)))].sort();
}

/** Project resolved claims, never configuration choices, into their canonical annotation set. */
export function finalizeAnnotationLabels(labels: readonly string[]): string[] {
    const unique = [...new Set(labels)].sort();
    const ancestors = new Map(unique.map(label => [label, getCapabilityAncestors(label)]));
    return unique.filter(label => !unique.some(other => other !== label
        && ancestors.get(other)!.has(label) && !ancestors.get(label)!.has(other)));
}

/** Diagnose a final-set bypass without silently repairing supplied or stored annotations. */
export function finalAnnotationIssues(labels: readonly string[]): string[] {
    const unique = [...new Set(labels)];
    const canonical = finalizeAnnotationLabels(unique);
    const issues: string[] = [];
    if (unique.length !== labels.length) issues.push('Final annotations contain duplicate labels.');
    const redundant = unique.filter(label => !canonical.includes(label)).sort();
    if (redundant.length) issues.push(`Final annotations contain redundant specialization ancestors: ${redundant.join(', ')}.`);
    const ordered = [...unique].sort();
    if (unique.some((label, index) => label !== ordered[index])) issues.push('Final annotations are not in canonical order.');
    return issues;
}
