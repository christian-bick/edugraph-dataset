import {bundledContext} from 'edugraph-ts/generated';
import {RELATION_IRIS, type OntologyContext} from 'edugraph-ts/core';
import type {LabelLensCatalog} from '../types/label-lenses.ts';
import {labelLenses} from '../validation/label-lenses.ts';
import {digestIdentity} from './content-identity.ts';

const scopeDimension = 'http://edugraph.io/edu#Scope';
const ordered = (values: readonly string[]) => [...new Set(values)].sort();
const compareCodeUnits = (left: string, right: string): number => left < right ? -1 : left > right ? 1 : 0;
const fail = (message: string): never => {throw new Error(`Label lenses: ${message}`);};

/** Resolve portable supervision families against one immutable ontology context. */
export function createLabelLensRegistry(catalog: LabelLensCatalog = labelLenses, context: OntologyContext = bundledContext) {
    if (catalog.version !== 1) fail('unsupported catalog version.');
    const lenses = [...catalog.lenses].sort((a, b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
    const ids = new Set<string>();
    for (const lens of lenses) {
        if (!lens.id.trim() || ids.has(lens.id)) fail(`invalid or duplicate lens ID '${lens.id}'.`);
        ids.add(lens.id);
        if (!context.lookupDescriptor(lens.root)?.dimensions.includes(scopeDimension)) fail(`unknown Scope root '${lens.root}'.`);
    }
    const descriptors = context.descriptors();
    const eligible = descriptors.filter(record => context.isLabelEligible(record.iri));
    const ancestry = new Map(eligible.map(record => [record.iri,
        new Set([record.iri, ...context.traverse(record.iri, RELATION_IRIS.structures)])]));
    // Release schema 1 records the same owner contract for every family.
    const membership = lenses.map(({id, root}) => ({id, root, completeness: 'owner-contract' as const, members: eligible
        .filter(record => ancestry.get(record.iri)!.has(root)).map(record => record.iri).sort()}));
    const lensByLabel = new Map<string, string>();
    for (const lens of membership) for (const member of lens.members) {
        if (lensByLabel.has(member)) fail(`overlapping lenses for '${member}'.`);
        lensByLabel.set(member, lens.id);
    }
    const conflictIds = new Set<string>();
    const conflicts = [...catalog.conflicts].map(rule => ({...rule, labels: ordered(rule.labels)}))
        .sort((a, b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
    for (const conflict of conflicts) {
        if (!conflict.id.trim() || conflictIds.has(conflict.id)) fail(`invalid or duplicate conflict ID '${conflict.id}'.`);
        conflictIds.add(conflict.id);
        if (!ids.has(conflict.lensId) || conflict.labels.length < 2
            || conflict.labels.some(label => lensByLabel.get(label) !== conflict.lensId)) {
            fail(`invalid members for conflict '${conflict.id}'.`);
        }
    }
    const relevant = ordered([...lenses.map(lens => lens.root), ...lensByLabel.keys()]);
    const snapshot = {version: 1 as const, lenses: membership, conflicts};
    const policyHash = digestIdentity({snapshot, ontology: relevant.map(iri => ({
        descriptor: context.lookupDescriptor(iri),
        assertions: [...context.authoredAssertions(iri)].sort((left, right) => compareCodeUnits(JSON.stringify(left), JSON.stringify(right))),
        eligibility: context.inspectLabel(iri),
        structures: ordered(context.traverse(iri, RELATION_IRIS.structures)),
        specializations: ordered(context.traverse(iri, RELATION_IRIS.specializes))
    }))});
    return {
        policyHash,
        /** JSON-compatible membership snapshot for audits and downstream supervision. */
        snapshot,
        /** Only membership supplied by ground-truth annotations; accepts stored short names or full IRIs. */
        suppliedLensIds: (labels: readonly string[]): string[] => ordered(labels.flatMap(label => {
            const id = lensByLabel.get(label.includes('://') ? label : `http://edugraph.io/edu/${label}`);
            return id === undefined ? [] : [id];
        }))
    };
}

export const labelLensRegistry = createLabelLensRegistry();
