import type {AuthoredCompetency, StandardsHierarchy} from '../types/standards.ts';
import type {CompetencyTarget} from '../types/ml-engine.ts';
import {labelSetKey} from './label-set-identity.ts';
import {listSpecModules, loadSpecTodos, loadTargets} from './spec-catalog.ts';
import {getTargetPrefix} from './spec-validator.ts';
import {findStandardIdForTarget, type StandardsCoverageSource} from './standards-coverage.ts';
import {sourceLeaves} from './standards-hierarchy.ts';
import {standardsRegistry} from './standards-registry.ts';

/** Inspect raw authored associations before production overlap selection discards equivalent draws. */
export function sourceCompetencies(hierarchy: StandardsHierarchy, source: StandardsCoverageSource) {
    const {standard, dimension} = hierarchy;
    const ids = sourceLeaves(hierarchy).map(node => node.id);
    const leaves = new Set(ids);
    const unresolved: string[] = [];
    const competencies: AuthoredCompetency[] = [];
    const groups = new Map<string, AuthoredCompetency>();
    const seen = new Set<string>();
    const add = (target: CompetencyTarget, disposition: 'active' | 'implementation', packageId?: string) => {
        const definition = getTargetPrefix(target.id);
        const leafId = findStandardIdForTarget(definition, ids);
        if (!leafId || seen.has(target.id)) {
            unresolved.push(target.id);
            return;
        }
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
    return {competencies, unresolved};
}

export async function readSourceCompetencies(hierarchy: StandardsHierarchy, specRoot?: string) {
    const name = standardsRegistry[hierarchy.standard].module;
    if (!listSpecModules(specRoot).includes(name)) return {competencies: [], unresolved: []};
    const [targets, todos] = await Promise.all([loadTargets(name, specRoot), loadSpecTodos(name, specRoot)]);
    return sourceCompetencies(hierarchy, {targets, ...todos});
}
