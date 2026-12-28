import {fileURLToPath} from 'node:url';
import {describe, expect, it} from 'vitest';
import {digestContent} from './content-identity.ts';
import {importIssues, importKmk, importScheme} from './iqb-import.ts';
import {IQB_LICENSE, IQB_PUBLISHER, kmkHierarchy, readKmkSource, type IqbScheme} from './kmk-source.ts';

const source = readKmkSource(fileURLToPath(new URL('../..', import.meta.url)));

// Exercise the entire graph offline with invented labels. Keep the upstream prose out of fixtures.
function fixture(scheme: IqbScheme) {
    const children = Object.groupBy(scheme.concepts, item => item.parent);
    const list = (parent: string) => children[parent]?.map(item => '<' + item.uri + '>').reverse().join(', ');
    const labels = {both: 'Grundlegendes und erhöhtes Anforderungsniveau', advanced: 'Erhöhtes Anforderungsniveau'};
    return `@prefix s: <http://www.w3.org/2004/02/skos/core#> .
@prefix d: <http://purl.org/dc/terms/> .
@prefix x: <${scheme.uri}> .
x: a s:ConceptScheme; d:creator "${IQB_PUBLISHER}"@de; d:license <${IQB_LICENSE}>;
   d:description "fixture"@de; s:hasTopConcept ${list(scheme.uri)} .
` + scheme.concepts.map(item => {
        const label = children[item.uri] && item.level ? labels[item.level] : 'Test';
        const parent = item.parent === scheme.uri ? 's:topConceptOf x:' : `s:broader <${item.parent}>`;
        const child = list(item.uri);
        return `<${item.uri}> a s:Concept; s:inScheme x:; s:notation "${item.notation}";
            ${parent}; s:prefLabel "${label}${item.alternative ? ' (' + item.alternative + ')' : ''}"@de
            ${child ? '; s:definition "Fixture"@de; s:narrower ' + child : ''} .`;
    }).reverse().join('\n');
}

const primary = source.schemes[0];
const ttl = fixture(primary);
function parse(text: string, pin = primary) {
    return importScheme({...pin, ...digestContent(text)}, Buffer.from(text));
}

describe('pinned SKOS conversion', () => {
    it('reconstructs the four ordered hierarchies despite reversed RDF triples', async () => {
        const manifest = structuredClone(source);
        const files = new Map<string, Buffer>();
        for (const scheme of manifest.schemes) {
            const bytes = Buffer.from(fixture(scheme));
            files.set(scheme.file, bytes);
            scheme.sha256 = digestContent(bytes).sha256;
        }
        const load = async (file: string, url: string) => {
            const scheme = manifest.schemes.find(item => item.file === file)!;
            expect(url).toBe(`https://raw.githubusercontent.com/${scheme.repository}/${scheme.revision}/${file}`);
            return files.get(file)!;
        };
        const converted = await importKmk(manifest, load);
        expect(importIssues(converted)).toEqual([]);
        expect(kmkHierarchy(converted)).toEqual(kmkHierarchy(source));
        expect(JSON.stringify(await importKmk(converted, load))).toBe(JSON.stringify(converted));
        expect(JSON.stringify(converted)).not.toContain('Grundlegendes');
    });

    it('does not trust unpinned bytes, duplicate IDs, malformed RDF, bad parents or broken inverses', () => {
        expect(() => importScheme(primary, Buffer.from(ttl))).toThrow('SHA-256 mismatch');
        expect(() => parse('bad turtle')).toThrow();
        expect(() => parse(ttl + '\n[] a s:Concept.')).toThrow('named IQB subject');
        expect(() => parse(ttl + '\nx: s:broader x:t6h.')).toThrow('Misplaced IQB');
        expect(() => parse(ttl.replace('s:ConceptScheme', 's:Concept'))).toThrow('Wrong IQB scheme');
        expect(() => parse(ttl.replace('s:Concept;', 's:ConceptScheme;'))).toThrow('Wrong IQB concept');
        expect(() => parse(ttl.replace('s:topConceptOf x:', 's:topConceptOf x:; s:broader x:'))).toThrow('Invalid IQB parent');
        expect(() => parse(ttl.replace('s:hasTopConcept ', 's:hasTopConcept x:t6h, '))).toThrow('duplicate IQB child');
        expect(() => parse(ttl.replace('s:hasTopConcept ', 's:hasTopConcept x:none, '))).toThrow('Broken IQB child');
        expect(() => parse(ttl.replace(/s:hasTopConcept <[^>]+>, /, 's:hasTopConcept ')))
            .toThrow('Missing inverse');
        expect(() => parse(ttl + '\nx:f5x a s:Concept.')).toThrow('Expected one');
        expect(() => parse(ttl.replace('s:prefLabel "Test"@de', 's:prefLabel "Test"@en'))).toThrow('Expected one');
        expect(() => parse(ttl, {...primary, concepts: [...primary.concepts, primary.concepts[0]]})).toThrow('Duplicate editorial');
        const loop = 'x:loop a s:Concept; s:inScheme x:; s:broader x:loop; s:narrower x:loop; s:prefLabel "Loop"@de .';
        expect(() => parse(ttl + '\n' + loop)).toThrow('cyclic');
    });

    it('detects a single file change, missing English copy, rights and uncertain applicability', () => {
        const candidate = structuredClone(source);
        candidate.schemes[0] = parse(ttl.replace(IQB_LICENSE, 'https://example.com/rights'), {...primary, concepts: []});
        expect(importIssues(candidate)).toEqual(expect.arrayContaining([
            expect.stringContaining('changed rights'), expect.stringContaining('Missing English summary')
        ]));
        const ahr = source.schemes[3];
        const input = fixture(ahr);
        expect(() => parse(input.replace('Erhöhtes Anforderungsniveau', 'Other'), ahr)).toThrow('course level');
        for (const tag of ['C1', 'A3', 'A1/A2']) {
            expect(() => parse(input.replace('(A1)', '(' + tag + ')'), ahr)).toThrow('alternative');
        }
    });
});
