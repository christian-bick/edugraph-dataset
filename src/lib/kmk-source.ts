import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import type {Applicability, SourceNode} from '../types/standards.ts';
import {createHierarchy} from './standards-hierarchy.ts';

export const KMK_PATH = 'data/standards/kmk.json';
export const IQB_LICENSE = 'https://creativecommons.org/publicdomain/zero/1.0/deed.de';
export const IQB_PUBLISHER = 'IQB - Institut zur Qualitätsentwicklung im Bildungswesen';

/** Navigation and ID namespaces belong to the edition, not to an upstream commit. */
export const stages = {
    Primary: {prefix: 'P22', edition: '2022', group: 'v10', scheme: 'i1', title: 'Primary school'},
    ESA: {prefix: 'ESA22', edition: '2022', group: 'v51', scheme: 'ie', title: 'First school leaving certificate'},
    MSA: {prefix: 'MSA22', edition: '2022', group: 'v51', scheme: 'im', title: 'Intermediate school leaving certificate'},
    AHR: {prefix: 'AHR12', edition: '2012', group: 'v55', scheme: 'l1', title: 'General higher education entrance qualification'}
} as const;
export type Stage = keyof typeof stages;

export interface IqbConcept {
    uri: string;
    parent: string;
    notation: string;
    labelSha256: string;
    definitionSha256?: string;
    summary: string;
    level?: Applicability['level'];
    alternative?: Applicability['alternative'];
}

export interface IqbScheme {
    stage: Stage;
    edition: string;
    uri: string;
    repository: string;
    revision: string;
    file: string;
    sha256: string;
    bytes: number;
    publisher: string;
    license: string;
    reference: string;
    descriptionSha256: string;
    concepts: IqbConcept[];
}

export interface KmkSource {
    schemaVersion: 1;
    schemes: IqbScheme[];
    notes: {source: string; reference: string; reason: string; related?: string[]}[];
}

export function readKmkSource(projectRoot: string): KmkSource {
    return JSON.parse(readFileSync(resolve(projectRoot, KMK_PATH), 'utf8'));
}

export function validatePins(source: KmkSource) {
    if (source.schemaVersion !== 1 || source.schemes.length !== Object.keys(stages).length) {
        throw new Error('Expected KMK Content schema 1 with four schemes.');
    }
    const revisions = new Map<string, string>();
    for (const [index, scheme] of source.schemes.entries()) {
        const {stage, repository, revision, file, sha256, uri, reference} = scheme;
        const config = stages[stage];
        if (stage !== Object.keys(stages)[index] || scheme.edition !== config.edition
            || repository !== `iqb-vocabs/${config.group}`
            || uri !== `https://w3id.org/iqb/${config.group}/${config.scheme}/`
            || !/^[a-f0-9]{40}$/.test(revision) || !/^[a-f0-9]{64}$/.test(sha256)
            || !/^[\w-]+\.ttl$/.test(file) || !file.startsWith(config.scheme + '_')
            || !reference.startsWith('https://www.kmk.org/')) {
            throw new Error(`Invalid IQB source pin for ${stage}.`);
        }
        if (revisions.has(repository) && revisions.get(repository) !== revision) {
            throw new Error(`Conflicting revisions for ${repository}.`);
        }
        revisions.set(repository, revision);
    }
}

export function kmkId({stage, uri}: IqbScheme, identity: string): string {
    const config = stages[stage];
    const root = `KMK.${config.prefix}.${config.scheme}`;
    if (identity === uri) return root;
    const suffix = identity.slice(uri.length);
    if (!identity.startsWith(uri) || !/^[a-zA-Z0-9_]+$/.test(suffix)) {
        throw new Error(`Invalid ${stage} concept URI: ${identity}.`);
    }
    return `${root}.${suffix}`;
}

/** Notation provides the ordered path, including real gaps such as Sek I 1.16. */
export function notationPath(stage: Stage, notation: string): number[] {
    if (stage === 'AHR' && notation === 'L') return [];
    const numeric = stage === 'AHR' ? notation.replace(/^L /, '') : notation;
    if ((stage === 'AHR' && numeric === notation) || !/^[1-9]\d*(\.[1-9]\d*)*$/.test(numeric)) {
        throw new Error(`Invalid ${stage} notation: ${notation}.`);
    }
    return numeric.split('.').map(Number);
}

function conceptNode(scheme: IqbScheme, item: IqbConcept): SourceNode {
    const {stage, edition} = scheme;
    const {uri, parent, notation, summary, level, alternative} = item;
    const path = notationPath(stage, notation);
    const depth = stage === 'Primary' || stage === 'AHR' ? 3 : 2;
    const scored = path.length === depth;
    const expectedLevel = stage === 'AHR' && path.length >= 2 ? ['both', 'advanced'][path[1] - 1] : undefined;
    if (path.length > depth || (stage === 'AHR' && path.length >= 2 && !expectedLevel)
        || level !== expectedLevel || (alternative !== undefined && (!scored || !level
            || !['A1', 'A2', 'B1', 'B2'].includes(alternative)))) {
        throw new Error(`Invalid applicability at ${uri}.`);
    }
    if (!summary?.trim() || !/^[a-f0-9]{64}$/.test(item.labelSha256)
        || (item.definitionSha256 !== undefined && !/^[a-f0-9]{64}$/.test(item.definitionSha256))) {
        throw new Error(`Invalid description at ${uri}.`);
    }
    return {
        id: kmkId(scheme, uri), sourceId: uri, notation, description: summary,
        kind: scored ? 'requirement' : path.length === 0 ? 'group' : path.length === 1 ? 'strand' : level ? 'level' : 'topic',
        parent: kmkId(scheme, parent), children: [], scored, searchable: true,
        applicability: {stage, edition, level, alternative}
    };
}

export function kmkHierarchy(source: KmkSource) {
    validatePins(source);
    const roots: string[] = [];
    const nodes = new Map<string, SourceNode>();
    const byUri = new Map<string, SourceNode>();
    for (const scheme of source.schemes) {
        const {stage, edition, uri, concepts} = scheme;
        if (scheme.publisher !== IQB_PUBLISHER || scheme.license !== IQB_LICENSE
            || !Number.isSafeInteger(scheme.bytes) || scheme.bytes < 1 || !/^[a-f0-9]{64}$/.test(scheme.descriptionSha256)) {
            throw new Error(`Invalid IQB provenance for ${stage}.`);
        }
        const root = kmkId(scheme, uri);
        roots.push(root);
        nodes.set(root, {
            id: root, sourceId: uri, notation: stage, description: stages[stage].title, kind: 'stage',
            parent: null, children: [], applicability: {stage, edition}, scored: false, searchable: false
        });
        const paths = new Map<string, number[]>();
        const lastChild = new Map<string, number>();
        for (const item of concepts) {
            const node = conceptNode(scheme, item);
            if (nodes.has(node.id)) throw new Error(`Duplicate IQB ID: ${node.id}.`);
            const parent = nodes.get(node.parent!);
            const path = notationPath(stage, item.notation);
            const parentPath = paths.get(item.parent);
            const top = stage === 'AHR' ? 0 : 1;
            if (!parent || (item.parent === uri ? path.length !== top
                : !parentPath || path.length !== parentPath.length + 1 || parentPath.some((n, i) => path[i] !== n))) {
                throw new Error(`Invalid IQB parent or order: ${item.uri} → ${item.parent}.`);
            }
            const position = path.at(-1) ?? 0;
            if (position <= (lastChild.get(item.parent) ?? -1)) throw new Error(`Duplicate or unordered notation: ${item.uri}.`);
            lastChild.set(item.parent, position);
            paths.set(item.uri, path);
            nodes.set(node.id, node);
            byUri.set(item.uri, node);
            parent.children.push(node.id);
        }
    }
    for (const node of nodes.values()) {
        if (!node.scored && !node.children.length) throw new Error(`Empty source branch: ${node.id}.`);
    }
    for (const note of source.notes) {
        const node = byUri.get(note.source);
        if (!node || !note.reason.trim() || !note.reference.startsWith('https://www.kmk.org/')) {
            throw new Error(`Unresolved editorial note: ${note.source}.`);
        }
        for (const uri of note.related ?? []) {
            const target = byUri.get(uri);
            const links = node.connections ??= {related: []};
            if (!target || target === node || links.related.includes(target.id)) throw new Error(`Invalid cross-link: ${uri}.`);
            links.related.push(target.id);
        }
    }
    return createHierarchy({standard: 'kmk', dimension: 'content'}, [...nodes.values()], roots, roots[0]);
}
