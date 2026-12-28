import {parseOntologySources, type RdfStatement} from 'edugraph-ts';
import {digestContent} from './content-identity.ts';
import {IQB_LICENSE, IQB_PUBLISHER, type IqbConcept, type IqbScheme, type KmkSource, notationPath, validatePins} from './kmk-source.ts';

const SKOS = 'http://www.w3.org/2004/02/skos/core#';
const TYPE = 'http://www.w3.org/1999/02/22-rdf-syntax-ns#type';
const DC = 'http://purl.org/dc/terms/';

/** A deliberately narrow profile of IQB's four Content schemes. RDF syntax belongs to the parser. */
function readGraph(file: string, bytes: Buffer) {
    const text = new TextDecoder('utf-8', {fatal: true}).decode(bytes);
    const triples = parseOntologySources([{name: file, kind: 'descriptors', text}]);
    const graph = new Map<string, Map<string, RdfStatement['object'][]>>();
    for (const {subject, predicate, rdf} of triples) {
        if (!rdf || rdf.subject.termType !== 'NamedNode') throw new Error(`Expected a named IQB subject in ${file}.`);
        const row = graph.get(subject) ?? new Map<string, RdfStatement['object'][]>();
        const values = row.get(predicate) ?? [];
        values.push(rdf.object);
        row.set(predicate, values);
        graph.set(subject, row);
    }
    const values = (id: string, predicate: string) => graph.get(id)?.get(predicate) ?? [];
    const one = (id: string, predicate: string, kind: 'NamedNode' | 'Literal' = 'NamedNode') => {
        const terms = values(id, predicate);
        const term = terms[0];
        if (terms.length !== 1 || term.termType !== kind || !term.value.trim()
            || (predicate === SKOS + 'prefLabel' && term.termType === 'Literal' && term.language !== 'de')) {
            throw new Error(`Expected one ${kind} for ${id} ${predicate}.`);
        }
        return term.value;
    };
    return {subjects: [...graph.keys()], values, one};
}

function courseLevel(label: string) {
    if (label === 'Grundlegendes und erhöhtes Anforderungsniveau') return 'both';
    if (label === 'Erhöhtes Anforderungsniveau') return 'advanced';
    throw new Error(`Unknown IQB course level: ${label}.`);
}

function alternativeOf(label: string) {
    const tags = label.match(/\b[A-Z]\d+\b/g);
    if (!tags) return undefined;
    const tag = tags[0];
    if (tags.length === 1 && (tag === 'A1' || tag === 'A2' || tag === 'B1' || tag === 'B2')) return tag;
    throw new Error(`Unknown or ambiguous IQB alternative: ${tags.join(', ')}.`);
}

export function importScheme(pin: IqbScheme, bytes: Buffer): IqbScheme {
    const digest = digestContent(bytes);
    if (digest.sha256 !== pin.sha256) throw new Error(`SHA-256 mismatch for ${pin.file}: ${digest.sha256}.`);
    const {subjects, one, values} = readGraph(pin.file, bytes);
    const {stage, uri: root} = pin;
    if (one(root, TYPE) !== SKOS + 'ConceptScheme') throw new Error(`Wrong IQB scheme: ${root}.`);
    const publisher = one(root, DC + 'creator', 'Literal');
    const license = one(root, DC + 'license');
    const descriptionSha256 = digestContent(one(root, DC + 'description', 'Literal')).sha256;
    const parents = new Map<string, string>();
    const labels = new Map<string, string>();
    const children = new Map<string, string[]>();
    for (const id of subjects) {
        const misplaced = id === root ? ['narrower', 'broader', 'topConceptOf', 'inScheme'] : ['hasTopConcept'];
        if (misplaced.some(predicate => values(id, SKOS + predicate).length)) {
            throw new Error(`Misplaced IQB hierarchy property on ${id}.`);
        }
        if (id !== root) {
            if (one(id, TYPE) !== SKOS + 'Concept' || one(id, SKOS + 'inScheme') !== root) {
                throw new Error(`Wrong IQB concept or scheme: ${id}.`);
            }
            const top = values(id, SKOS + 'topConceptOf').length > 0;
            const parent = one(id, SKOS + (top ? 'topConceptOf' : 'broader'));
            if (top ? parent !== root || values(id, SKOS + 'broader').length : parent === root) {
                throw new Error(`Invalid IQB parent: ${id}.`);
            }
            parents.set(id, parent);
            labels.set(id, one(id, SKOS + 'prefLabel', 'Literal'));
        }
        const links = values(id, SKOS + (id === root ? 'hasTopConcept' : 'narrower'));
        const ids = links.map(child => child.value);
        if (links.some(link => link.termType !== 'NamedNode') || ids.length !== new Set(ids).size) {
            throw new Error(`Invalid or duplicate IQB child: ${id}.`);
        }
        children.set(id, ids);
    }
    for (const [id, links] of children) {
        for (const child of links) {
            if (parents.get(child) !== id) throw new Error(`Broken IQB child link: ${id} → ${child}.`);
        }
    }
    for (const [id, parent] of parents) {
        if (!children.get(parent)?.includes(id)) throw new Error(`Missing inverse IQB link: ${id} → ${parent}.`);
    }

    // SKOS links are sets. Numeric notation recovers publisher order without relying on triple order.
    const summaries = new Map(pin.concepts.map(item => [item.uri, item.summary]));
    if (summaries.size !== pin.concepts.length) throw new Error(`Duplicate editorial URI for ${stage}.`);
    const concepts: IqbConcept[] = [];
    const visit = (parent: string, inherited?: IqbConcept['level']) => {
        const ordered = children.get(parent)!.map(uri => {
            const notation = one(uri, SKOS + 'notation', 'Literal').trim();
            return {uri, notation, path: notationPath(stage, notation)};
        }).sort((a, b) => (a.path.at(-1) ?? 0) - (b.path.at(-1) ?? 0));
        for (const {uri, notation, path} of ordered) {
            const label = labels.get(uri)!;
            const definitionSha256 = values(uri, SKOS + 'definition').length
                ? digestContent(one(uri, SKOS + 'definition', 'Literal')).sha256 : undefined;
            const level = stage === 'AHR' && path.length === 2 ? courseLevel(label) : inherited;
            const alternative = stage === 'AHR' ? alternativeOf(label) : undefined;
            concepts.push({
                uri, parent, notation, labelSha256: digestContent(label).sha256, definitionSha256,
                summary: summaries.get(uri) ?? '', level, alternative
            });
            visit(uri, level);
        }
    };
    visit(root);
    if (concepts.length !== parents.size) throw new Error(`Unreachable or cyclic IQB concepts in ${pin.file}.`);
    return {
        stage, edition: pin.edition, uri: root, repository: pin.repository, revision: pin.revision,
        file: pin.file, ...digest, publisher, license, reference: pin.reference, descriptionSha256, concepts
    };
}

/** Only this explicit update operation reads Turtle. The manifest supplies pins and independent English copy. */
export async function importKmk(
    manifest: KmkSource,
    load: (file: string, url: string) => Promise<Buffer>
): Promise<KmkSource> {
    validatePins(manifest);
    const schemes = await Promise.all(manifest.schemes.map(async pin => {
        const url = `https://raw.githubusercontent.com/${pin.repository}/${pin.revision}/${pin.file}`;
        return importScheme(pin, await load(pin.file, url));
    }));
    return {schemaVersion: 1, schemes, notes: manifest.notes};
}

export function importIssues(candidate: KmkSource) {
    const issues: string[] = [];
    for (const {stage, publisher, license, concepts} of candidate.schemes) {
        if (license !== IQB_LICENSE || publisher !== IQB_PUBLISHER) {
            issues.push(`Review changed rights for ${stage}: ${publisher}, ${license}.`);
        }
        for (const item of concepts) {
            if (!item.summary.trim()) issues.push(`Missing English summary: ${item.uri}.`);
        }
    }
    return issues;
}
