import {labelLensRegistry} from './label-lenses.ts';
import {createRequire} from 'node:module';
import {bundledContext} from 'edugraph-ts/generated';
import type {OntologyContext} from 'edugraph-ts/core';
import {labelDependencies} from '../validation/label-dependencies.ts';
import {labelDependencyActivation} from '../validation/label-dependency-activation.ts';
import {labelDependencyFacets} from '../validation/label-dependency-selections.ts';
import type {
    DependencyEntitySelector, DependencyFacet, DependencyRelationInput, LabelDependencyActivation, LabelDependencyGraph
} from '../types/label-dependencies.ts';
import {digestIdentity} from './content-identity.ts';

const require = createRequire(import.meta.url);
const ontologyVersion: string = require('edugraph-ts/package.json').version;
const startMarker = '<!-- label-dependency-review:start -->';
const endMarker = '<!-- label-dependency-review:end -->';
const selectedEntities = (selection: DependencyEntitySelector): readonly string[] =>
    'root' in selection ? [selection.root] : selection.labels;
const inputEntities = (input: DependencyRelationInput): readonly string[] => [
    ...selectedEntities(input.selection), ...input.ignore ?? [],
    ...(input.within ? [input.within.root, ...input.within.ignore ?? []] : [])
];

/** Snapshot the authored graph and activation policy for a self-contained review. */
export function buildLabelDependencyReview(input: {
    graph?: LabelDependencyGraph;
    activation?: LabelDependencyActivation;
    facets?: Readonly<Record<string, DependencyFacet>>;
    context?: Pick<OntologyContext, 'lookupDescriptor'>;
} = {}) {
    const graph = structuredClone(input.graph ?? labelDependencies);
    const activation = structuredClone(input.activation ?? labelDependencyActivation);
    const facets = structuredClone(input.facets ?? labelDependencyFacets);
    const context = input.context ?? bundledContext;
    const iris = [...new Set([
        ...graph.entities,
        ...graph.relations.flatMap(relation => [
            ...relation.inputs.flatMap(inputEntities), ...relation.outputs.flatMap(selectedEntities)
        ]),
        ...activation.context.allAreasWithin, ...activation.context.anyAreasWithin ?? [],
        ...Object.values(facets).flatMap(selectedEntities),
        ...activation.conflicts.flatMap(conflict => conflict.labels),
        ...[...activation.exclusions, ...activation.exemptions ?? []].flatMap(exclusion => exclusion.alternatives.flatMap(alternative =>
            alternative.inputs.flatMap(inputEntities)))
    ])].sort();
    const entities = iris.map(iri => {
        const descriptor = context.lookupDescriptor(iri);
        if (!descriptor) throw new Error(`Dependency review names an unknown ontology entity: ${iri}`);
        return {iri, name: iri.slice(iri.lastIndexOf('/') + 1),
            dimensions: [...descriptor.dimensions], definitions: [...descriptor.definitions]};
    });
    const data = {version: 1 as const, ontologyVersion, graph, activation, facets, entities, lenses: structuredClone(labelLensRegistry.snapshot), lensPolicyHash: labelLensRegistry.policyHash};
    return {...data, sourceHash: digestIdentity(data)};
}

export type LabelDependencyReview = ReturnType<typeof buildLabelDependencyReview>;

/** Replace the owned data block while preserving the surrounding review and renderer. */
export function embedLabelDependencyReview(html: string, data: LabelDependencyReview): string {
    if (html.split(startMarker).length !== 2 || html.split(endMarker).length !== 2
        || html.indexOf(startMarker) > html.indexOf(endMarker)) {
        throw new Error('Dependency review needs one ordered pair of embedded-data markers.');
    }
    const newline = html.includes('\r\n') ? '\r\n' : '\n';
    const json = JSON.stringify(data, null, 2).replace(/</g, '\\u003c')
        .replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029').replace(/\n/g, newline);
    const block = [startMarker, '<script id="label-dependency-data" type="application/json">',
        json, '</script>', endMarker].join(newline);
    return html.slice(0, html.indexOf(startMarker)) + block
        + html.slice(html.indexOf(endMarker) + endMarker.length);
}
