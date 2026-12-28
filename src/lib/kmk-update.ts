import {digestIdentity} from './content-identity.ts';
import {importIssues} from './iqb-import.ts';
import {kmkHierarchy, kmkId, type KmkSource} from './kmk-source.ts';
import {readSourceCompetencies} from './source-competencies.ts';
import {sourceLeaves} from './standards-hierarchy.ts';

function inventory(source: KmkSource) {
    return new Map(source.schemes.flatMap(scheme => scheme.concepts.map(item =>
        [item.uri, {...item, id: kmkId(scheme, item.uri)}] as const)));
}

export function compareKmk(before: KmkSource, after: KmkSource) {
    const previous = inventory(before);
    const current = inventory(after);
    const affected = new Set<string>();
    const changes: string[] = [];
    for (const [uri, item] of previous) {
        if (current.has(uri)) continue;
        changes.push(`Removed ${item.id} ${uri}`);
        affected.add(item.id);
    }
    for (const [uri, item] of current) {
        const old = previous.get(uri);
        const changesBefore = changes.length;
        if (!old) changes.push(`Added ${item.id} ${uri}`);
        else {
            if (old.parent !== item.parent) changes.push(`Moved ${item.id}: ${old.parent} → ${item.parent}`);
            for (const key of ['notation', 'level', 'alternative', 'summary', 'labelSha256', 'definitionSha256'] as const) {
                if (old[key] !== item[key]) changes.push(`Changed ${item.id} ${key}: ${old[key] ?? '–'} → ${item[key] ?? '–'}`);
            }
        }
        if (changes.length > changesBefore) affected.add(item.id);
    }
    for (const scheme of after.schemes) {
        const old = before.schemes.find(item => item.uri === scheme.uri);
        if (!old) continue;
        for (const key of ['file', 'revision', 'sha256', 'bytes', 'reference', 'publisher', 'license', 'descriptionSha256'] as const) {
            if (old[key] === scheme[key]) continue;
            changes.push(`Changed ${scheme.stage} ${key}: ${old[key]} → ${scheme[key]}`);
            if (key === 'license' || key === 'publisher' || key === 'descriptionSha256') affected.add(kmkId(scheme, scheme.uri));
        }
    }
    for (const uri of new Set([...before.notes, ...after.notes].map(item => item.source))) {
        const notes = (source: KmkSource) => digestIdentity(source.notes.filter(note => note.source === uri));
        if (notes(before) !== notes(after)) {
            changes.push(`Changed editorial notes: ${uri}`);
            const node = current.get(uri) ?? previous.get(uri);
            if (node) affected.add(node.id);
        }
    }
    return {changes, affected};
}

export async function planKmkUpdate(previous: KmkSource, candidate: KmkSource, specRoot?: string) {
    const {changes, affected} = compareKmk(previous, candidate);
    const issues = importIssues(candidate);
    const prior = kmkHierarchy(previous);
    const {competencies, unresolved} = await readSourceCompetencies(prior, specRoot);
    const affectedDefinitions = competencies.filter(({leafId}) => {
        for (let id: string | null = leafId; id; id = prior.nodes[id].parent) {
            if (affected.has(id)) return true;
        }
        return false;
    }).map(entry => `${entry.leafId} — ${entry.definition}`);
    const lines = candidate.schemes.map(scheme => {
        const path = `${scheme.repository}@${scheme.revision}/${scheme.file}`;
        const old = previous.schemes.find(item => item.uri === scheme.uri);
        if (old?.revision === scheme.revision && old.file === scheme.file && old.sha256 !== scheme.sha256) {
            issues.push(`Different bytes for immutable input ${path}.`);
        }
        return `${scheme.stage}: ${path} (${scheme.sha256})`;
    });
    if (!issues.length) {
        try {
            const hierarchy = kmkHierarchy(candidate);
            const leaves = sourceLeaves(hierarchy);
            for (const {stage} of candidate.schemes) {
                lines.push(`${stage} leaves: ${leaves.filter(item => item.applicability.stage === stage).length}`);
            }
            const active = await readSourceCompetencies(hierarchy, specRoot);
            for (const id of active.unresolved) issues.push(`Unresolved competency: ${id}`);
        } catch (error) {
            issues.push(error instanceof Error ? error.message : String(error));
        }
    }
    return {lines, changes, affectedDefinitions, issues, previouslyUnresolved: unresolved};
}
