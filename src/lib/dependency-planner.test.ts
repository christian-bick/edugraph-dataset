import {describe, expect, it} from 'vitest';
import {digestIdentity} from './content-identity.ts';
import {planCompatibility} from './compatibility.ts';
import {
    DEPENDENCY_NODE_KINDS,
    DEPENDENCY_PLANNER_EPOCH,
    countImagesAffectedOnlyByTypeFiles,
    createDependencyGraphSnapshot,
    explainAffectedNode,
    generationPlanDependencyHash,
    planDependencyDelta,
    type DependencyGraphSnapshot,
    type DependencyNode,
    type DependencyNodeKind,
    type DependencyMatchingIndex
} from './dependency-planner.ts';
import {matchTupleNodeId} from './matching.ts';

function node(
    id: string,
    kind: DependencyNodeKind,
    dependencies: string[] = [],
    input = id
): DependencyNode {
    return {
        id,
        kind,
        dependencies,
        input_hash: digestIdentity(input),
        output: {content_hash: digestIdentity(`output:${input}`)}
    };
}

function completeGraph(changed?: {id: string; input: string}): DependencyGraphSnapshot {
    const nodes = DEPENDENCY_NODE_KINDS.map((kind, index) => {
        const id = `${index}:${kind}`;
        return node(
            id,
            kind,
            index === 0 ? [] : [`${index - 1}:${DEPENDENCY_NODE_KINDS[index - 1]}`],
            changed?.id === id ? changed.input : id
        );
    });
    return createDependencyGraphSnapshot(nodes);
}

describe('dependency delta planning', () => {
    it.each(DEPENDENCY_NODE_KINDS)(
        'computes the complete reverse closure when %s changes',
        kind => {
            const index = DEPENDENCY_NODE_KINDS.indexOf(kind);
            const id = `${index}:${kind}`;
            const previous = completeGraph();
            const current = completeGraph({id, input: `${id}:changed`});
            const plan = planDependencyDelta(previous, current);
            const expected = DEPENDENCY_NODE_KINDS.slice(index)
                .map((nodeKind, offset) => `${index + offset}:${nodeKind}`);

            expect(plan.clean).toBe(false);
            expect(plan.changed_roots).toEqual([id]);
            expect(plan.affected_nodes).toEqual([...expected].sort());
            expect(plan.schedule).toEqual(expected);
            expect(plan.reuse_nodes).toHaveLength(index);
            expect(explainAffectedNode(plan, expected.at(-1)!)).toBe(expected.join(' -> '));
        }
    );

    it('uses previous edges to invalidate dependents of a removed node', () => {
        const previous = createDependencyGraphSnapshot([
            node('source', 'source-file'),
            node('generator', 'generator-module', ['source']),
            node('pair', 'generation-pair', ['generator'])
        ]);
        const current = createDependencyGraphSnapshot([
            node('generator', 'generator-module'),
            node('pair', 'generation-pair', ['generator'])
        ]);

        const plan = planDependencyDelta(previous, current);
        expect(plan.removed_nodes).toEqual(['source']);
        expect(plan.affected_nodes).toEqual(['generator', 'pair']);
        expect(explainAffectedNode(plan, 'pair')).toBe('source -> generator -> pair');
    });

    it('fails closed on a planner epoch change and reuses only unchanged outputs', () => {
        const previous = createDependencyGraphSnapshot([
            node('source', 'source-file'),
            node('view', 'view-module')
        ], DEPENDENCY_PLANNER_EPOCH - 1);
        const current = createDependencyGraphSnapshot([
            node('source', 'source-file'),
            node('view', 'view-module')
        ]);
        const clean = planDependencyDelta(previous, current);
        expect(clean.clean).toBe(true);
        expect(clean.rebuild_nodes).toEqual(['source', 'view']);
        expect(clean.reusable_outputs).toEqual({});

        const incremental = planDependencyDelta(current, createDependencyGraphSnapshot([
            node('source', 'source-file', [], 'changed'),
            node('view', 'view-module')
        ]));
        expect(incremental.reuse_nodes).toEqual(['view']);
        expect(incremental.reusable_outputs.view).toEqual(current.nodes.view.output);
    });

    it('produces the same deterministic outputs as a clean build for every change kind', () => {
        const evaluate = (
            graph: DependencyGraphSnapshot,
            reusable: Readonly<Record<string, string>> = {},
            schedule = planDependencyDelta(null, graph).schedule
        ): Record<string, string> => {
            const outputs: Record<string, string> = {...reusable};
            for (const id of schedule) {
                const current = graph.nodes[id];
                outputs[id] = digestIdentity({
                    input: current.input_hash,
                    dependencies: current.dependencies.map(dependency => outputs[dependency])
                });
            }
            return outputs;
        };
        const previousGraph = completeGraph();
        const previousOutputs = evaluate(previousGraph);

        for (let index = 0; index < DEPENDENCY_NODE_KINDS.length; index++) {
            const id = `${index}:${DEPENDENCY_NODE_KINDS[index]}`;
            const current = completeGraph({id, input: `${id}:changed`});
            const plan = planDependencyDelta(previousGraph, current);
            const reusable = Object.fromEntries(plan.reuse_nodes.map(nodeId => [nodeId, previousOutputs[nodeId]]));
            expect(evaluate(current, reusable, plan.schedule)).toEqual(evaluate(current));
        }
    });

    it('keeps measured planning work linear as a dependency chain grows', () => {
        const chain = (length: number, changed = false) => createDependencyGraphSnapshot(
            Array.from({length}, (_, index) => node(
                `node-${index.toString().padStart(4, '0')}`,
                index === 0 ? 'source-file' : 'coverage-record',
                index === 0 ? [] : [`node-${(index - 1).toString().padStart(4, '0')}`],
                index === 0 && changed ? 'changed' : `input-${index}`
            ))
        );
        const work = (length: number) => {
            const plan = planDependencyDelta(chain(length), chain(length, true));
            return Object.values(plan.work).reduce((sum, value) => sum + value, 0);
        };

        expect(work(400)).toBeLessThanOrEqual(work(200) * 2 + 10);
    });
});

describe('type-file image attribution', () => {
    const schema = 'source:src/types/schema.ts';
    const implementation = 'source:src/generators/second/generator.ts';
    const ontology = 'ontology:second-target';
    const policy = 'matching-policy:test';
    const viewCapability = 'view-capability:common';
    const targets = ['first', 'second'];
    const matchId = (name: string) => matchTupleNodeId('test', name, name, 'common');

    function matchingIndex(inputHash: string, narrowSecond = false): DependencyMatchingIndex {
        return {
            target_ids_by_label: {},
            targets_without_ontology_labels: targets,
            matched_pair_keys_by_target: Object.fromEntries(targets.map(name => [name, [`${name}#common`]])),
            generation_plans_by_target: Object.fromEntries(targets.map(name => {
                const alternatives = narrowSecond && name === 'second' ? ['small'] : ['small', 'large'];
                const result = planCompatibility({
                    identity: {targetId: name, generatorId: name, viewId: 'common'},
                    inputHash, targetLabels: [], generatorLabels: [], viewLabels: [],
                    fields: [{owner: 'generator', field: 'size', alternatives: alternatives.map(id => ({id, labels: []}))}]
                });
                if (!result.supported) throw new Error('Fixture plan must be supported');
                return [name, {[`${name}#common`]: result.plan}];
            }))
        };
    }

    function fixture(typeFile = 'problems.ts', narrowSecond = false) {
        const typeSource = `source:src/types/${typeFile}`;
        const previousIndex = matchingIndex('before');
        const currentIndex = matchingIndex('after', narrowSecond);
        const nodes = [
            node(typeSource, 'source-file'), node(schema, 'source-file'), node(implementation, 'source-file'),
            node(ontology, 'ontology-entity'), node(policy, 'matching-policy'),
            node(viewCapability, 'view-capability', [typeSource]),
            node('view:common', 'view-module', [viewCapability])
        ];
        const changedMatchHashes = new Map<string, string>();
        for (const name of targets) {
            const second = name === 'second';
            const generator = `generator:${name}`;
            const capability = `generator-capability:${name}`;
            const modulePair = `module-pair:${name}#common`;
            const target = `target-capability:${name}`;
            const match = matchId(name);
            const pair = `pair:${name}#common`;
            const pairKey = `${name}#common`;
            const previousPlan = previousIndex.generation_plans_by_target[name][pairKey];
            const currentPlan = currentIndex.generation_plans_by_target[name][pairKey];
            changedMatchHashes.set(match, generationPlanDependencyHash(currentPlan));
            nodes.push(
                node(capability, 'generator-capability', second ? [typeSource, schema] : [typeSource]),
                node(generator, 'generator-module', second ? [capability, implementation] : [capability]),
                node(modulePair, 'module-pair', [policy, capability, viewCapability]),
                node(target, 'target-capability', second ? [ontology] : []),
                {...node(match, 'match-tuple', [target, modulePair]), input_hash: generationPlanDependencyHash(previousPlan)},
                node(pair, 'generation-pair', [generator, 'view:common', match]),
                node(`image:${name}`, 'image', [pair, match])
            );
        }
        // The source hashes of the capabilities feed the tuple hashes as well.
        const changed = nodes.map(entry => {
            const matchHash = changedMatchHashes.get(entry.id);
            if (matchHash) return {...entry, input_hash: matchHash};
            return entry.id === typeSource || entry.kind === 'generator-capability' || entry.kind === 'view-capability'
                ? node(entry.id, entry.kind, entry.dependencies, `changed:${entry.id}`) : entry;
        });
        const previous = createDependencyGraphSnapshot(nodes, undefined, previousIndex);
        const current = (entries = changed) => createDependencyGraphSnapshot(entries, undefined, currentIndex);
        return {nodes, changed, previous, current};
    }

    function count(previous: DependencyGraphSnapshot | null, current: DependencyGraphSnapshot) {
        return countImagesAffectedOnlyByTypeFiles(previous, current, planDependencyDelta(previous, current));
    }

    it.each(['compatibility.ts', 'module-spec.ts', 'view-spec.ts', 'problems.ts',
        'generation-plan.ts', 'ml-engine.ts', 'generator-spec.ts'])(
        'attributes shared capability and tuple hash changes to %s', file => {
            const {previous, current} = fixture(file);
            expect(count(previous, current())).toBe(2);
        });

    it('treats a match with a different admissible generation plan as an independent cause', () => {
        const {previous, current} = fixture('problems.ts', true);
        expect(count(previous, current())).toBe(1);
    });

    it.each(['previous', 'current'] as const)('does not infer unchanged matching semantics without the %s matching index', missing => {
        const {nodes, changed, previous, current} = fixture();
        const before = missing === 'previous' ? createDependencyGraphSnapshot(nodes) : previous;
        const after = missing === 'current' ? createDependencyGraphSnapshot(changed) : current();
        expect(count(before, after)).toBe(0);
    });

    it.each([
        {root: schema, expected: 1},
        {root: implementation, expected: 1},
        {root: ontology, expected: 1},
        {root: policy, expected: 0},
        {root: 'pair:second#common', expected: 1},
    ])('excludes images also reached by $root', ({root, expected}) => {
        const {changed, previous, current} = fixture();
        const edited = changed.map(entry => entry.id === root
            ? node(entry.id, entry.kind, entry.dependencies, `changed:${root}`) : entry);
        expect(count(previous, current(edited))).toBe(expected);
    });

    it('treats a removed source and its rewired capability as an independent cause', () => {
        const {changed, previous, current} = fixture();
        const edited = changed.filter(entry => entry.id !== schema).map(entry => ({
            ...entry, dependencies: entry.dependencies.filter(dependency => dependency !== schema)
        }));
        expect(count(previous, current(edited))).toBe(1);
    });

    it.each(['changed kind', 'changed dependencies', 'no path from the type file'] as const)(
        'preserves an independent capability root with %s', reason => {
            const {nodes, changed, previous, current} = fixture();
            const capability = 'generator-capability:second';
            const withoutType = (entry: DependencyNode) => ({...entry, dependencies: [schema]});
            const before = nodes.map(entry => {
                if (entry.id !== capability) return entry;
                if (reason === 'changed kind') return {...entry, kind: 'generator-module' as const};
                if (reason === 'no path from the type file') return withoutType(entry);
                return entry;
            });
            const after = changed.map(entry => entry.id === capability && reason !== 'changed kind'
                ? withoutType(entry) : entry);
            expect(count(createDependencyGraphSnapshot(before, undefined, previous.matching_index), current(after))).toBe(1);
        });

    it('combines a previous edge and a current edge when traversing the supplied plan roots', () => {
        const typeSource = 'source:src/types/problems.ts';
        const module = 'generator:rewired';
        const image = 'image:survives';
        const previous = createDependencyGraphSnapshot([
            node(typeSource, 'source-file'), node(module, 'generator-module', [typeSource]), node(image, 'image')
        ]);
        const current = createDependencyGraphSnapshot([
            node(typeSource, 'source-file', [], 'changed'), node(module, 'generator-module'), node(image, 'image', [module])
        ]);
        // Supply only the type root to isolate traversal. A complete delta plan
        // also names the rewired nodes as independent causes.
        expect(countImagesAffectedOnlyByTypeFiles(previous, current, {
            clean: false, changed_roots: [typeSource], affected_nodes: [image]
        })).toBe(1);
        expect(count(previous, current)).toBe(0);
    });

    it('counts surviving affected images, excluding new, removed and unrelated image nodes', () => {
        const {nodes, changed, previous, current} = fixture();
        const unrelated = node('image:unrelated', 'image');
        const before = createDependencyGraphSnapshot([...nodes, unrelated], undefined, previous.matching_index);
        const after = current([
            ...changed.filter(entry => entry.id !== 'image:second'), unrelated,
            node('image:new', 'image', ['pair:first#common', matchId('first')])
        ]);
        expect(count(before, after)).toBe(1);
    });

    it('skips unchanged graphs and clean plans without a comparable baseline', () => {
        const {nodes, previous, current} = fixture();
        const stale = createDependencyGraphSnapshot(nodes, DEPENDENCY_PLANNER_EPOCH - 1);
        expect(count(previous, previous)).toBe(0);
        expect(count(null, current())).toBe(0);
        expect(count(stale, current())).toBe(0);
    });
});

describe('dependency graph contracts', () => {
    const planFor = (targetId: string, generatorId = 'g') => {
        const result = planCompatibility({identity: {targetId, generatorId, viewId: 'v'}, inputHash: 'inputs',
            targetLabels: [], generatorLabels: [], viewLabels: [], fields: []});
        if (!result.supported) throw new Error('Empty fixture plan must be supported');
        return result.plan;
    };

    it('persists canonical plans together with their matched pair references', () => {
        const index: DependencyMatchingIndex = {
            target_ids_by_label: {}, targets_without_ontology_labels: ['b', 'a'],
            matched_pair_keys_by_target: {b: ['g#v'], a: ['g#v']},
            generation_plans_by_target: {b: {'g#v': planFor('b')}, a: {'g#v': planFor('a')}}
        };
        const graph = createDependencyGraphSnapshot([], undefined, index);
        expect(Object.keys(graph.matching_index!.generation_plans_by_target)).toEqual(['a', 'b']);
        expect(JSON.parse(JSON.stringify(graph)).matching_index.generation_plans_by_target)
            .toEqual(graph.matching_index!.generation_plans_by_target);
    });

    it('rejects legacy, missing, corrupt, and misaddressed plans instead of creating bare matches', () => {
        const index: DependencyMatchingIndex = {target_ids_by_label: {}, targets_without_ontology_labels: [],
            matched_pair_keys_by_target: {a: ['g#v']}, generation_plans_by_target: {a: {'g#v': planFor('a')}}};
        const {generation_plans_by_target: _plans, ...legacy} = index;
        expect(() => createDependencyGraphSnapshot([], undefined, legacy as DependencyMatchingIndex)).toThrow('lacks generation plans');
        expect(() => createDependencyGraphSnapshot([], undefined, {...index, generation_plans_by_target: {}})).toThrow('differ from recorded pairs');
        expect(() => createDependencyGraphSnapshot([], undefined, {...index,
            generation_plans_by_target: {a: {'g#v': {...planFor('a'), hash: 'tampered'}}}})).toThrow('content hash mismatch');
        expect(() => createDependencyGraphSnapshot([], undefined, {...index,
            generation_plans_by_target: {a: {'g#v': planFor('b')}}})).toThrow('identity is invalid');
        expect(() => createDependencyGraphSnapshot([], undefined, {...index,
            generation_plans_by_target: {...index.generation_plans_by_target, b: {'g#v': planFor('b')}}})).toThrow('unreferenced');
    });

    it('rejects duplicate, missing, self, and unsupported node definitions', () => {
        expect(() => createDependencyGraphSnapshot([
            node('same', 'source-file'), node('same', 'view-module')
        ])).toThrow('Duplicate dependency node id');
        expect(() => createDependencyGraphSnapshot([
            node('view', 'view-module', ['missing'])
        ])).toThrow('references missing node');
        expect(() => createDependencyGraphSnapshot([
            node('view', 'view-module', ['view'])
        ])).toThrow('depends on itself');
        expect(() => createDependencyGraphSnapshot([
            {...node('bad', 'view-module'), kind: 'unknown' as DependencyNodeKind}
        ])).toThrow('Unsupported dependency node kind');
    });

    it('rejects a cycle in the affected schedule', () => {
        const cyclic = createDependencyGraphSnapshot([
            node('left', 'source-file', ['right']),
            node('right', 'view-module', ['left'])
        ]);
        expect(() => planDependencyDelta(null, cyclic)).toThrow('contains a cycle');
    });

});
