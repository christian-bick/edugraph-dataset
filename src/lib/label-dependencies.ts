import {bundledContext} from 'edugraph-ts/generated';
import {RELATION_IRIS, type OntologyContext} from 'edugraph-ts/core';
import {labelDependencies} from '../validation/label-dependencies.ts';
import {labelDependencyActivation} from '../validation/label-dependency-activation.ts';
import {labelDependencyFacets} from '../validation/label-dependency-selections.ts';
import type {
    CompiledLabelDependencyGraph, DependencyAssessment, DependencyEntitySelector, DependencyFacet,
    DependencyRelationInput, DependencyTrigger, DependencyTriggerResult, LabelDependencyActivation,
    LabelDependencyEvaluation, LabelDependencyGraph
} from '../types/label-dependencies.ts';
import {digestIdentity} from './content-identity.ts';

const AREA_DIMENSION = 'http://edugraph.io/edu#Area';
const EVALUATOR_VERSION = 10;
const ordered = (values: readonly string[]): string[] => [...new Set(values)].sort();
const fail = (message: string): never => {throw new Error(`Label dependency graph: ${message}`);};
const nonempty = (value: unknown): value is string => typeof value === 'string' && value.trim().length > 0;
const object = (value: unknown): value is Record<string, unknown> =>
    value !== null && typeof value === 'object' && !Array.isArray(value);
const knownKeys = (value: object, allowed: readonly string[], location: string): void => {
    const unknown = Object.keys(value).filter(key => !allowed.includes(key));
    if (unknown.length) fail(`${location} has unknown fields: ${unknown.join(', ')}.`);
};

/** Compile entity/relation nodes once; evaluation still reads the original annotations without graph traversal. */
export function compileLabelDependencyGraph(
    graph: LabelDependencyGraph = labelDependencies,
    activation: LabelDependencyActivation = labelDependencyActivation,
    context: OntologyContext = bundledContext,
    facets: Readonly<Record<string, DependencyFacet>> = labelDependencyFacets
): CompiledLabelDependencyGraph {
    if (!object(graph) || graph.version !== 2) fail('unsupported entity graph version.');
    knownKeys(graph, ['version', 'entities', 'relations'], 'entity graph');
    if (!Array.isArray(graph.entities) || !graph.entities.length) fail('entities must be a nonempty array.');
    const entities = new Set<string>();
    const descriptor = (label: unknown, location: string, declared: boolean): void => {
        if (!nonempty(label) || !context.lookupDescriptor(label)) fail(`${location} names unknown descriptor '${label}'.`);
        if (declared && !entities.has(label as string)) fail(`${location} names undeclared entity '${label}'.`);
    };
    for (const entity of graph.entities) {
        descriptor(entity, 'entity', false);
        if (entities.has(entity)) fail(`duplicate entity '${entity}'.`);
        entities.add(entity);
    }
    const selectorKey = (selection: DependencyEntitySelector, declared: boolean): string => {
        if (!object(selection)) fail('selection must be an object.');
        knownKeys(selection, ['root', 'labels'], 'selection');
        if (('root' in selection) === ('labels' in selection)) fail('selection needs exactly one root or labels selector.');
        if ('root' in selection) {
            descriptor(selection.root, 'selection root', declared);
            return JSON.stringify({root: selection.root});
        }
        if (!Array.isArray(selection.labels) || !selection.labels.length) fail('selection needs nonempty labels.');
        for (const label of selection.labels) descriptor(label, 'selection label', declared);
        return JSON.stringify({labels: ordered(selection.labels)});
    };
    const facetNames = new Map<string, string>();
    if (!object(facets)) fail('facets must be an object.');
    for (const [name, facet] of Object.entries(facets)) {
        if (!object(facet)) fail(`facet '${name}' must be an object.`);
        const {check: _check, ...selection} = facet;
        const key = selectorKey(selection as DependencyEntitySelector, false);
        if (facetNames.has(key)) fail(`ambiguous diagnostic selectors '${facetNames.get(key)}' and '${name}'.`);
        facetNames.set(key, name);
    }
    const facetName = (selection: DependencyEntitySelector, declared: boolean): string => {
        const name = facetNames.get(selectorKey(selection, declared));
        if (!name) fail('selection has no diagnostic facet.');
        return name!;
    };
    const inputTrigger = (input: DependencyRelationInput, declared: boolean): DependencyTrigger => {
        if (!object(input)) fail('relation input must be an object.');
        knownKeys(input, ['selection', 'source', 'within', 'ignore'], 'relation input');
        selectorKey(input.selection, declared);
        if (input.source === 'areas') {
            const root = 'root' in input.selection ? input.selection.root : fail('Area inputs require a root selector.');
            if (input.within !== undefined) fail('Area inputs cannot have a within qualifier.');
            if (input.ignore !== undefined) {
                if (!Array.isArray(input.ignore) || !input.ignore.length) fail('Area input ignore needs nonempty roots.');
                for (const root of input.ignore) descriptor(root, 'Area input ignored root', declared);
            }
            return {areaWithin: input.ignore ? {root, ignore: input.ignore} : root};
        }
        if (input.source !== 'annotations') fail(`unknown input source '${input.source}'.`);
        if (input.ignore !== undefined) fail('annotation inputs ignore branches only inside a within qualifier.');
        const family = facetName(input.selection, declared);
        if (input.within === undefined) return {family};
        if (!object(input.within)) fail('within qualifier must be an object.');
        knownKeys(input.within, ['root', 'ignore'], 'within qualifier');
        descriptor(input.within.root, 'within root', declared);
        if (input.within.ignore !== undefined) {
            if (!Array.isArray(input.within.ignore) || !input.within.ignore.length) fail('within ignore needs nonempty roots.');
            for (const root of input.within.ignore) descriptor(root, 'within ignored root', declared);
        }
        return {familyWithin: {family, ...input.within}};
    };
    const allInputs = (inputs: readonly DependencyRelationInput[], declared: boolean): DependencyTrigger => {
        if (!Array.isArray(inputs) || !inputs.length) fail('relation needs nonempty inputs.');
        const triggers = inputs.map(input => inputTrigger(input, declared));
        return triggers.length === 1 ? triggers[0] : {all: triggers};
    };
    const anyAlternatives = (triggers: readonly DependencyTrigger[]): DependencyTrigger =>
        triggers.length === 1 ? triggers[0] : {any: triggers};
    if (!Array.isArray(graph.relations)) fail('relations must be an array.');
    const ids = new Set<string>();
    const rules = new Map<string, {id: string; alternatives: DependencyTrigger[]; assess: string[]}>();
    for (const relation of graph.relations) {
        if (!object(relation) || !nonempty(relation.id) || !nonempty(relation.ruleId)) fail('relations need nonempty IDs and ruleIds.');
        knownKeys(relation, ['id', 'ruleId', 'inputs', 'outputs'], `relation '${relation.id}'`);
        if (ids.has(relation.id)) fail(`duplicate relation '${relation.id}'.`);
        ids.add(relation.id);
        const when = allInputs(relation.inputs, true);
        if (!Array.isArray(relation.outputs) || !relation.outputs.length) fail(`relation '${relation.id}' needs outputs.`);
        const assess = ordered(relation.outputs.map(output => facetName(output, true)));
        const previous = rules.get(relation.ruleId);
        if (previous) {
            if (JSON.stringify(previous.assess) !== JSON.stringify(assess)) fail(`alternatives of rule '${relation.ruleId}' need identical outputs.`);
            previous.alternatives.push(when);
        } else rules.set(relation.ruleId, {id: relation.ruleId, alternatives: [when], assess});
    }
    if (!object(activation) || activation.version !== 1) fail('unsupported activation version.');
    knownKeys(activation, ['version', 'context', 'conflicts', 'exclusions', 'exemptions', 'reportOnlyFacets', 'reportOnlyCompletenessKinds'], 'activation');
    if (!Array.isArray(activation.reportOnlyFacets)
        || activation.reportOnlyFacets.some(name => !Object.hasOwn(facets, name))) fail('activation names unknown report-only facet.');
    if (!Array.isArray(activation.reportOnlyCompletenessKinds)
        || activation.reportOnlyCompletenessKinds.some(kind => kind !== 'selection')) fail('activation names unknown report-only completeness kind.');
    if (!Array.isArray(activation.exclusions)) fail('activation exclusions must be an array.');
    if (!Array.isArray(activation.conflicts)) fail('activation conflicts must be an array.');
    const compileExceptions = (kind: 'exclusions' | 'exemptions') => {
        const exceptions = activation[kind];
        if (exceptions !== undefined && !Array.isArray(exceptions)) fail(`activation ${kind} must be an array.`);
        return (exceptions ?? []).map((exception: NonNullable<LabelDependencyActivation['exemptions']>[number]) => {
            if (!object(exception)) fail(`activation ${kind} entry must be an object.`);
            knownKeys(exception, ['id', 'alternatives', 'facets'], `activation ${kind} entry`);
            if (!Array.isArray(exception.alternatives) || !exception.alternatives.length) fail(`${kind} entry needs nonempty alternatives.`);
            return {id: exception.id, facets: exception.facets, when: anyAlternatives(exception.alternatives.map(alternative => {
                if (!object(alternative)) fail(`${kind} alternative must be an object.`);
                knownKeys(alternative, ['inputs'], `${kind} alternative`);
                return allInputs(alternative.inputs, false);
            }))};
        });
    };
    const compiled: CompiledLabelDependencyGraph = {
        version: 1, context: activation.context, facets,
        rules: [...rules.values()].map(({id, alternatives, assess}) => ({id, when: anyAlternatives(alternatives), assess})),
        conflicts: activation.conflicts,
        exclusions: compileExceptions('exclusions'),
        exemptions: compileExceptions('exemptions')
    };
    validateCompiledLabelDependencyGraph(compiled, context);
    return structuredClone(compiled);
}

/** Reject malformed authored contracts before any sample is assessed. Cyclic entity dependencies are valid. */
export function validateLabelDependencyGraph(
    graph: LabelDependencyGraph | CompiledLabelDependencyGraph,
    context: OntologyContext = bundledContext,
    activation: LabelDependencyActivation = labelDependencyActivation
): void {
    if (object(graph) && graph.version === 2) compileLabelDependencyGraph(graph, activation, context);
    else validateCompiledLabelDependencyGraph(graph as CompiledLabelDependencyGraph, context);
}

function validateCompiledLabelDependencyGraph(graph: CompiledLabelDependencyGraph, context: OntologyContext): void {
    if (!object(graph) || graph.version !== 1) fail('unsupported version.');
    knownKeys(graph, ['version', 'context', 'facets', 'rules', 'conflicts', 'exclusions', 'exemptions'], 'graph');
    if (!object(graph.context) || graph.context.requireArea !== true
        || !Array.isArray(graph.context.allAreasWithin) || !graph.context.allAreasWithin.length) {
        fail('context requires nonempty Area roots and requireArea: true.');
    }
    knownKeys(graph.context, ['allAreasWithin', 'anyAreasWithin', 'requireArea'], 'context');
    if (graph.context.anyAreasWithin !== undefined
        && (!Array.isArray(graph.context.anyAreasWithin) || !graph.context.anyAreasWithin.length)) {
        fail('context anyAreasWithin requires nonempty Area roots.');
    }
    const validateDescriptor = (label: unknown, location: string, eligible: boolean): void => {
        if (!nonempty(label)) fail(`${location} must name a descriptor.`);
        const descriptor = context.lookupDescriptor(label as string);
        if (!descriptor) fail(`${location} names unknown descriptor '${label}'.`);
        if (eligible && !context.isLabelEligible(label as string)) fail(`${location} names ineligible descriptor '${label}'.`);
    };
    for (const root of [...graph.context.allAreasWithin, ...graph.context.anyAreasWithin ?? []]) {
        validateDescriptor(root, 'context root', false);
        if (!context.lookupDescriptor(root)!.dimensions.includes(AREA_DIMENSION)) fail(`context root '${root}' is not an Area.`);
    }
    if (!object(graph.facets) || !Object.keys(graph.facets).length) fail('facets must be a nonempty object.');
    for (const [name, facet] of Object.entries(graph.facets)) {
        if (!nonempty(name) || !object(facet)) fail('facets must have nonempty names and object selectors.');
        knownKeys(facet, ['root', 'labels', 'check'], `facet '${name}'`);
        if (('root' in facet) === ('labels' in facet)) fail(`facet '${name}' needs exactly one root or label selector.`);
        if (facet.check !== undefined && facet.check !== 'presence-only') fail(`facet '${name}' has unknown check.`);
        if ('root' in facet) validateDescriptor(facet.root, `facet '${name}' root`, false);
        else {
            if (!Array.isArray(facet.labels) || !facet.labels.length) fail(`facet '${name}' needs nonempty labels.`);
            for (const label of facet.labels) validateDescriptor(label, `facet '${name}' label`, true);
        }
    }
    const path = new Set<object>();
    const validateTrigger = (trigger: DependencyTrigger): void => {
        if (!object(trigger)) fail('trigger must be an object.');
        if (path.has(trigger)) fail('cyclic trigger expression.');
        path.add(trigger);
        const keys = Object.keys(trigger);
        if (keys.length !== 1) fail('trigger needs exactly one selector.');
        if ('family' in trigger) {
            if (!nonempty(trigger.family) || !Object.hasOwn(graph.facets, trigger.family)) fail(`unknown trigger family '${trigger.family}'.`);
        } else if ('any' in trigger || 'all' in trigger) {
            const selector = 'any' in trigger ? 'any' : 'all';
            const children = 'any' in trigger ? trigger.any : trigger.all;
            if (!Array.isArray(children) || !children.length) fail(`${selector} trigger needs nonempty alternatives.`);
            for (const child of children) validateTrigger(child);
        } else if ('areaWithin' in trigger) {
            const within = trigger.areaWithin;
            const root = typeof within === 'string' ? within : within?.root;
            const validateArea = (label: unknown) => {
                validateDescriptor(label, 'trigger Area root', false);
                if (!context.lookupDescriptor(label as string)!.dimensions.includes(AREA_DIMENSION)) {
                    fail(`trigger root '${label}' is not an Area.`);
                }
            };
            validateArea(root);
            if (typeof within !== 'string') {
                if (!object(within)) fail('areaWithin trigger needs an Area root.');
                knownKeys(within, ['root', 'ignore'], 'areaWithin trigger');
                if (within.ignore !== undefined) {
                    if (!Array.isArray(within.ignore) || !within.ignore.length) fail('areaWithin ignore needs nonempty Area roots.');
                    for (const ignored of within.ignore) validateArea(ignored);
                }
            }
        } else if ('familyWithin' in trigger) {
            const within = trigger.familyWithin;
            if (!object(within)) fail('familyWithin trigger needs a family and root.');
            knownKeys(within, ['family', 'root', 'ignore'], 'familyWithin trigger');
            if (!nonempty(within.family) || !Object.hasOwn(graph.facets, within.family)) {
                fail(`unknown trigger family '${within.family}'.`);
            }
            validateDescriptor(within.root, 'familyWithin root', false);
            if (within.ignore !== undefined) {
                if (!Array.isArray(within.ignore) || !within.ignore.length) fail('familyWithin ignore needs nonempty roots.');
                for (const root of within.ignore) validateDescriptor(root, 'familyWithin ignored root', false);
            }
        } else fail(`unknown trigger selector '${keys[0]}'.`);
        path.delete(trigger);
    };
    if (!Array.isArray(graph.rules)) fail('rules must be an array.');
    const ids = new Set<string>();
    for (const rule of graph.rules) {
        if (!object(rule) || !nonempty(rule.id)) fail('rules need nonempty IDs.');
        knownKeys(rule, ['id', 'when', 'assess'], `rule '${rule.id}'`);
        if (ids.has(rule.id)) fail(`duplicate rule '${rule.id}'.`);
        ids.add(rule.id);
        validateTrigger(rule.when);
        if (!Array.isArray(rule.assess) || !rule.assess.length) fail(`rule '${rule.id}' needs assessment facets.`);
        for (const facet of rule.assess) {
            if (!Object.hasOwn(graph.facets, facet)) fail(`rule '${rule.id}' assesses unknown facet '${facet}'.`);
        }
    }
    if (graph.conflicts !== undefined && !Array.isArray(graph.conflicts)) fail('conflicts must be an array.');
    for (const conflict of graph.conflicts ?? []) {
        if (!object(conflict) || !nonempty(conflict.id)) fail('conflicts need nonempty IDs.');
        knownKeys(conflict, ['id', 'facet', 'labels'], `conflict '${conflict.id}'`);
        if (ids.has(conflict.id)) fail(`duplicate rule '${conflict.id}'.`);
        ids.add(conflict.id);
        if (!nonempty(conflict.facet) || !Object.hasOwn(graph.facets, conflict.facet)) {
            fail(`conflict '${conflict.id}' names an unknown facet.`);
        }
        if (!Array.isArray(conflict.labels) || ordered(conflict.labels).length < 2) {
            fail(`conflict '${conflict.id}' needs at least two distinct labels.`);
        }
        for (const label of conflict.labels) validateDescriptor(label, `conflict '${conflict.id}' label`, true);
        const facet = graph.facets[conflict.facet];
        for (const label of conflict.labels) {
            const ancestors = new Set([label, ...context.traverse(label, 'root' in facet
                ? RELATION_IRIS.structures : RELATION_IRIS.specializes)]);
            if ('root' in facet ? !ancestors.has(facet.root) : !facet.labels.some(candidate => ancestors.has(candidate))) {
                fail(`conflict '${conflict.id}' label '${label}' does not belong to its facet.`);
            }
        }
    }
    for (const kind of ['exclusions', 'exemptions'] as const) {
        const exceptions = graph[kind];
        if (exceptions !== undefined && !Array.isArray(exceptions)) fail(`${kind} must be an array.`);
        for (const exception of exceptions ?? []) {
            if (!object(exception) || !nonempty(exception.id)) fail(`${kind} need nonempty IDs.`);
            knownKeys(exception, ['id', 'when', 'facets'], `${kind} '${exception.id}'`);
            if (ids.has(exception.id)) fail(`duplicate rule '${exception.id}'.`);
            ids.add(exception.id);
            validateTrigger(exception.when);
            if (!Array.isArray(exception.facets) || !exception.facets.length) fail(`${kind} '${exception.id}' needs facets.`);
            for (const facet of exception.facets) {
                if (!Object.hasOwn(graph.facets, facet)) fail(`${kind} '${exception.id}' names an unknown facet.`);
            }
        }
    }
}

/** One indexed, ontology-bound evaluator. It neither executes generators nor alters labels. */
export function createLabelDependencyEvaluator(
    authoredGraph: LabelDependencyGraph | CompiledLabelDependencyGraph = labelDependencies,
    context: OntologyContext = bundledContext,
    activation: LabelDependencyActivation = labelDependencyActivation
) {
    const graph = authoredGraph.version === 2 ? compileLabelDependencyGraph(authoredGraph, activation, context)
        : structuredClone(authoredGraph);
    validateCompiledLabelDependencyGraph(graph, context);
    const descriptors = context.descriptors();
    const ancestry = new Map(descriptors.map(record => [record.iri,
        new Set([record.iri, ...context.traverse(record.iri, RELATION_IRIS.structures)])]));
    const capabilityAncestors = new Map(descriptors.map(record => [record.iri,
        new Set([record.iri, ...context.traverse(record.iri, RELATION_IRIS.specializes)])]));
    const eligible = new Set(descriptors.filter(record => context.isLabelEligible(record.iri)).map(record => record.iri));
    const areaLabels = new Set(descriptors.filter(record => record.dimensions.includes(AREA_DIMENSION)).map(record => record.iri));
    const facetContains = (facet: DependencyFacet, label: string): boolean => eligible.has(label)
        && ('root' in facet ? ancestry.get(label)!.has(facet.root)
            : facet.labels.some(candidate => capabilityAncestors.get(label)!.has(candidate)));
    const families = new Map(Object.entries(graph.facets).map(([name, facet]) => [name,
        new Set(descriptors.filter(record => facetContains(facet, record.iri)).map(record => record.iri))]));
    const compare = (left: string, right: string): number => left < right ? -1 : left > right ? 1 : 0;
    const rules = [...graph.rules].sort((left, right) => compare(left.id, right.id));
    const conflictRules = [...graph.conflicts ?? []].map(rule => ({...rule, labels: ordered(rule.labels)}))
        .sort((left, right) => compare(left.id, right.id));
    const exclusionRules = [...graph.exclusions ?? []].sort((left, right) => compare(left.id, right.id));
    const exemptionRules = [...graph.exemptions ?? []].sort((left, right) => compare(left.id, right.id));
    const normalizeTrigger = (trigger: DependencyTrigger): unknown => {
        if ('any' in trigger || 'all' in trigger) {
            const selector = 'any' in trigger ? 'any' : 'all';
            const children = 'any' in trigger ? trigger.any : trigger.all;
            return {[selector]: children.map(normalizeTrigger)
                .sort((left, right) => compare(JSON.stringify(left), JSON.stringify(right)))};
        }
        if ('familyWithin' in trigger) return {familyWithin: {
            family: trigger.familyWithin.family, root: trigger.familyWithin.root,
            ...(trigger.familyWithin.ignore ? {ignore: ordered(trigger.familyWithin.ignore)} : {})
        }};
        if ('areaWithin' in trigger && typeof trigger.areaWithin !== 'string') return {areaWithin: {
            root: trigger.areaWithin.root,
            ...(trigger.areaWithin.ignore ? {ignore: ordered(trigger.areaWithin.ignore)} : {})
        }};
        return trigger;
    };
    const triggerRoots = (trigger: DependencyTrigger): string[] => 'areaWithin' in trigger
        ? typeof trigger.areaWithin === 'string' ? [trigger.areaWithin] : [trigger.areaWithin.root, ...trigger.areaWithin.ignore ?? []]
        : 'familyWithin' in trigger ? [trigger.familyWithin.root, ...trigger.familyWithin.ignore ?? []]
            : 'any' in trigger ? trigger.any.flatMap(triggerRoots)
                : 'all' in trigger ? trigger.all.flatMap(triggerRoots) : [];
    const relevant = new Set([...areaLabels, ...graph.context.allAreasWithin, ...graph.context.anyAreasWithin ?? [],
        ...[...families.values()].flatMap(labels => [...labels]),
        ...Object.values(graph.facets).flatMap(facet => 'root' in facet ? [facet.root] : [...facet.labels]),
        ...[...rules, ...exclusionRules, ...exemptionRules].flatMap(rule => triggerRoots(rule.when))]);
    const policyHash = digestIdentity({
        evaluatorVersion: EVALUATOR_VERSION,
        graph: {
            version: graph.version,
            context: {allAreasWithin: ordered(graph.context.allAreasWithin),
                ...(graph.context.anyAreasWithin ? {anyAreasWithin: ordered(graph.context.anyAreasWithin)} : {}), requireArea: true},
            facets: Object.keys(graph.facets).sort().map(name => {
                const facet = graph.facets[name];
                return {name, selector: 'root' in facet ? {root: facet.root} : {labels: ordered(facet.labels)},
                    check: facet.check ?? 'annotation-presence'};
            }),
            rules: rules.map(rule => ({id: rule.id, when: normalizeTrigger(rule.when), assess: ordered(rule.assess)})),
            conflicts: conflictRules.map(rule => ({id: rule.id, facet: rule.facet, labels: ordered(rule.labels)})),
            exclusions: exclusionRules.map(rule => ({id: rule.id, when: normalizeTrigger(rule.when), facets: ordered(rule.facets)})),
            exemptions: exemptionRules.map(rule => ({id: rule.id, when: normalizeTrigger(rule.when), facets: ordered(rule.facets)}))
        },
        ontology: ordered([...relevant]).map(label => ({
            descriptor: context.lookupDescriptor(label),
            assertions: [...context.authoredAssertions(label)].sort((left, right) => compare(JSON.stringify(left), JSON.stringify(right))),
            eligibility: context.inspectLabel(label),
            ancestry: ordered([...ancestry.get(label)!]),
            capabilities: ordered([...capabilityAncestors.get(label)!])
        }))
    });

    const evaluate = (inputLabels: readonly string[], resolvedAreas: readonly string[] = []): LabelDependencyEvaluation => {
        const labels = ordered(inputLabels);
        const contextLabels = ordered([...labels, ...resolvedAreas]);
        const errors = contextLabels.flatMap(label => !context.lookupDescriptor(label) ? [`Unknown descriptor '${label}'.`]
            : !eligible.has(label) ? [`Ineligible descriptor '${label}'.`] : []);
        for (const label of resolvedAreas) {
            if (eligible.has(label) && !areaLabels.has(label)) errors.push(`Resolved context label '${label}' is not an Area.`);
        }
        const areas = contextLabels.filter(label => areaLabels.has(label));
        const outsideAreas = areas.filter(label => !graph.context.allAreasWithin.some(root => ancestry.get(label)!.has(root)));
        if (!areas.length) errors.push('At least one resolved Area is required.');
        const requiredRoots = graph.context.anyAreasWithin;
        const hasRequiredArea = requiredRoots === undefined
            || areas.some(label => requiredRoots.some(root => ancestry.get(label)!.has(root)));
        const status = errors.length ? 'invalid_context'
            : outsideAreas.length || !hasRequiredArea ? 'outside_policy_scope' : 'eligible';
        const resultContext = {status, areas, outsideAreas} as LabelDependencyEvaluation['context'];
        if (status === 'invalid_context') return {context: resultContext, errors: ordered(errors), triggers: [], assessments: [], conflicts: []};
        const selected = new Map([...families].map(([name, members]) => [name, labels.filter(label => members.has(label))]));

        const triggerResult = (trigger: DependencyTrigger): Omit<DependencyTriggerResult, 'ruleId'> => {
            if ('family' in trigger) {
                const found = selected.get(trigger.family)!;
                return {status: found.length ? 'present' : 'absent', labels: found};
            }
            if ('areaWithin' in trigger) {
                const within = trigger.areaWithin;
                const root = typeof within === 'string' ? within : within.root;
                const ignore = typeof within === 'string' ? [] : within.ignore ?? [];
                const found = areas.filter(area => ancestry.get(area)!.has(root)
                    && !ignore.some(ignored => ancestry.get(area)!.has(ignored)));
                return {status: found.length ? 'present' : 'absent', labels: found};
            }
            if ('familyWithin' in trigger) {
                const {family, root, ignore = []} = trigger.familyWithin;
                const found = selected.get(family)!.filter(label => !ignore.some(ignored => ancestry.get(label)!.has(ignored)));
                return {status: found.length && found.every(label => ancestry.get(label)!.has(root)) ? 'present' : 'absent',
                    labels: found};
            }
            const children = ('any' in trigger ? trigger.any : trigger.all).map(triggerResult);
            return {
                status: ('any' in trigger ? children.some(child => child.status === 'present')
                    : children.every(child => child.status === 'present')) ? 'present' : 'absent',
                labels: ordered(children.flatMap(child => child.labels))
            };
        };

        const activeExclusions = exclusionRules.filter(rule => triggerResult(rule.when).status === 'present');
        const activeExemptions = exemptionRules.filter(rule => triggerResult(rule.when).status === 'present');
        const exemptFacets = new Set([...activeExclusions, ...activeExemptions].flatMap(rule => rule.facets));
        const exclusionConflicts = activeExclusions.flatMap(rule => ordered(rule.facets).flatMap(facet => {
            const current = selected.get(facet)!;
            return current.length ? [{ruleId: rule.id, facet, labels: current,
                reason: 'This annotation family is excluded in the resolved Area context.'}] : [];
        }));
        const conflicts = conflictRules.flatMap(rule => {
            const choices = rule.labels.filter(candidate => selected.get(rule.facet)!.some(label => capabilityAncestors.get(label)!.has(candidate)));
            return choices.length < 2 ? [] : [{ruleId: rule.id, facet: rule.facet,
                labels: selected.get(rule.facet)!.filter(label => choices.some(candidate => capabilityAncestors.get(label)!.has(candidate))),
                reason: 'Mutually exclusive annotation claims are present together.'}];
        });
        if (status === 'outside_policy_scope') return {context: resultContext, errors: [], triggers: [], assessments: [], conflicts: [...conflicts, ...exclusionConflicts]};

        const assessAnnotation = (ruleId: string, facet: string): DependencyAssessment => {
            const current = selected.get(facet)!;
            return {ruleId, facet, labels: current,
                status: current.length ? 'satisfied' : 'missing',
                reason: graph.facets[facet].check === 'presence-only'
                    ? current.length ? 'Range facet is present under existing semantics; no bounds were calculated.'
                        : 'Missing range facet under existing semantics; no replacement bounds were calculated.'
                    : current.length ? 'A label from the required annotation family is present.'
                        : 'No label from the required annotation family is present.'};
        };
        const triggers = rules.map(rule => ({ruleId: rule.id, ...triggerResult(rule.when)}));
        const assessments = triggers.flatMap((trigger, index) => trigger.status === 'present'
            ? ordered(rules[index].assess).filter(facet => !exemptFacets.has(facet))
                .map(facet => assessAnnotation(trigger.ruleId, facet)) : []);
        return {context: resultContext, errors: ordered(errors), triggers, assessments, conflicts: [...conflicts, ...exclusionConflicts]};
    };
    return {policyHash, evaluate};
}
