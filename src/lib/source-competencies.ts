import type {AuthoredCompetency, StandardsHierarchy, StandardsSelection} from '../types/standards.ts';
import type {CompetencyTarget} from '../types/ml-engine.ts';
import {labelSetKey} from './label-set-identity.ts';
import {listSpecModules, loadSpecTodos, loadTargets, type SpecTodos} from './spec-catalog.ts';
import {getTargetPrefix} from './spec-validator.ts';
import type {WorkCounters} from './work-counters.ts';
import {sourceLeaves} from './standards-hierarchy.ts';
import {standardsRegistry} from './standards-registry.ts';

export interface StandardsCoverageSource extends SpecTodos {
    targets: CompetencyTarget[];
}

function matchingLeafIds(
    targetId: string,
    leafIds: readonly string[],
    counters?: WorkCounters
): string[] {
    counters?.add('coverage.target_standard_lookups');
    let index = standardIdIndices.get(leafIds);
    if (!index) {
        index = buildStandardIdIndex(leafIds, counters);
        standardIdIndices.set(leafIds, index);
    }

    let node = index;
    const matched: string[] = [];
    for (let position = 0; position < targetId.length; position++) {
        counters?.add('coverage.target_id_characters');
        const next = node.children.get(targetId[position]);
        if (!next) break;
        node = next;
        if (node.standardId
            && (position === targetId.length - 1 || targetId[position + 1] === '-')) {
            matched.push(node.standardId);
        }
    }
    return matched;
}

interface StandardIdIndexNode {
    children: Map<string, StandardIdIndexNode>;
    standardId?: string;
}

const standardIdIndices = new WeakMap<readonly string[], StandardIdIndexNode>();

const buildStandardIdIndex = (
    leafIds: readonly string[],
    counters?: WorkCounters
): StandardIdIndexNode => {
    counters?.add('coverage.standard_indices');
    const root: StandardIdIndexNode = {children: new Map()};
    for (const standardId of leafIds) {
        let node = root;
        for (const character of standardId) {
            counters?.add('coverage.standard_id_characters');
            let child = node.children.get(character);
            if (!child) {
                child = {children: new Map()};
                node.children.set(character, child);
            }
            node = child;
        }
        node.standardId = standardId;
    }
    return root;
};

/** Legacy callers choose the longest boundary match. Coverage reports multiple candidates separately. */
export function findStandardIdForTarget(
    targetId: string,
    leafIds: readonly string[],
    counters?: WorkCounters
): string | null {
    return matchingLeafIds(targetId, leafIds, counters).at(-1) ?? null;
}

/** Inspect raw authored associations before production overlap selection discards equivalent draws. */
export function sourceCompetencies(hierarchy: StandardsHierarchy, source: StandardsCoverageSource) {
    return indexSourceCompetencies(hierarchy, sourceLeaves(hierarchy).map(node => node.id), source);
}

/** Resolve against all scored source IDs before applying a grade or course filter. */
export function indexSourceCompetencies(
    {standard, dimension}: StandardsSelection,
    ids: readonly string[],
    source: StandardsCoverageSource,
    counters?: WorkCounters
) {
    const ambiguous = new Set<string>();
    const leaves = new Set(ids);
    const unresolved: string[] = [];
    const competencies: AuthoredCompetency[] = [];
    const groups = new Map<string, AuthoredCompetency>();
    const seen = new Set<string>();
    const add = (target: CompetencyTarget, disposition: 'active' | 'implementation', packageId?: string) => {
        const definition = getTargetPrefix(target.id);
        const matches = matchingLeafIds(definition, ids, counters);
        if (matches.length > 1 || seen.has(target.id)) ambiguous.add(target.id);
        if (matches.length !== 1 || ambiguous.has(target.id)) {
            unresolved.push(target.id);
            return;
        }
        const [leafId] = matches;
        seen.add(target.id);
        const key = JSON.stringify([definition, disposition, packageId]);
        let group = groups.get(key);
        if (!group) {
            group = {standard, dimension, leafId, definition, disposition, permutations: [], packageId};
            groups.set(key, group);
            competencies.push(group);
        }
        group.permutations.push({id: target.id, labelKey: labelSetKey(target.labels)});
    };
    for (const target of source.targets) add(target, 'active');
    for (const todo of source.implementationTodos) add(todo, 'implementation', todo.implementation.id);
    const explicit = (leafId: string, title: string, disposition: 'ontology' | 'beyondScope', packageId?: string) => {
        if (!leaves.has(leafId)) {
            unresolved.push(leafId);
            return;
        }
        competencies.push({standard, dimension, leafId, definition: title, permutations: [], disposition, packageId});
    };
    for (const todo of source.ontologyTodos) explicit(todo.standardId, todo.title, 'ontology', todo.ontology.id);
    for (const entry of source.beyondScope) explicit(entry.standardId, entry.title, 'beyondScope');
    return {competencies, unresolved, ambiguous: [...ambiguous]};
}

export async function readSourceCompetencies(hierarchy: StandardsHierarchy, specRoot?: string) {
    const name = standardsRegistry[hierarchy.standard].module;
    if (!listSpecModules(specRoot).includes(name)) return {competencies: [], unresolved: []};
    const [targets, todos] = await Promise.all([loadTargets(name, specRoot), loadSpecTodos(name, specRoot)]);
    return sourceCompetencies(hierarchy, {targets, ...todos});
}
