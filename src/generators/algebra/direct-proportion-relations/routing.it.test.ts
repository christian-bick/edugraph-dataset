import {fileURLToPath} from 'node:url';
import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {assessLabelDependencyCoverage} from '../../../lib/label-dependency-coverage.ts';
import {buildCompatibleModulePairIndex, matchesTarget, matchTargets} from '../../../lib/matching.ts';
import {loadGeneratorModelCatalog, loadViewModelCatalog} from '../../../lib/model-catalog.ts';
import {generatePlannedDraw} from '../../../lib/planned-generation.ts';
import {inspectPositiveOwnership} from '../../../lib/spec-ownership.ts';
import {spec as covariationSource} from '../../../spec/ccss/grade-06.ts';
import {spec as proportionalitySource} from '../../../spec/ccss/grade-07.ts';
import {isDirectProportionCovariationProblem} from '../../../types/problem-guards/direct-proportion.ts';
import {DirectProportionRelationsGenerator} from './generator.ts';

const legacyId = 'algebra-covariation';
const directId = 'direct-proportion-relations';
const modelView = 'algebra-dependent-equation-model';
const covariationRoutes = [
    ['6.EE.C.9-model-dependent-quantity', modelView],
    ['6.EE.C.9-relate-equation-table-graph', 'algebra-covariation-interpretation'],
    ['6.EE.C.9-tabulate-and-graph-covariation', 'algebra-covariation-table-graph']
] as const;
const proportionalityRoutes = [
    ['7.RP.A.2b-find-proportionality-constant', 'proportionality-constant-identification'],
    ['7.RP.A.2c-write-proportional-equation', modelView],
    ['7.RP.A.2d-explain-proportional-graph-points', 'algebra-proportional-graph-interpretation']
] as const;

it('routes exact covariation payloads and keeps the Grade 6 coordinate scope independent', async () => {
    const ids = [...new Set([...covariationRoutes, ...proportionalityRoutes].map(([, viewId]) => viewId))];
    const [generators, views] = await Promise.all([
        loadGeneratorModelCatalog(undefined, undefined, new Map([legacyId, directId].map(id =>
            [id, fileURLToPath(new URL(`../${id}/spec.ts`, import.meta.url))]))),
        loadViewModelCatalog(undefined, undefined, new Map(ids.map(id =>
            [id, fileURLToPath(new URL(`../../../visuals/views/operations/${id}/spec.ts`, import.meta.url))])))
    ]);
    const pairs = buildCompatibleModulePairIndex(generators, views);
    const expectedPairs = [...covariationRoutes.map(([, viewId]) => `${legacyId}#${viewId}`),
        ...proportionalityRoutes.map(([, viewId]) => `${directId}#${viewId}`)];
    expect(pairs.orderedPairs.map(({generator, view}) => `${generator.generatorId}#${view.viewId}`).sort())
        .toEqual(expectedPairs.sort());
    expect(views.find(view => view.viewId === modelView)?.problemType).toBe('DependentEquationCovariationProblem');
    expect(generators.find(generator => generator.generatorId === directId)?.problemType).toBe('DirectProportionCovariationProblem');
    expect(inspectPositiveOwnership({
        modules: [...generators.map(generator => ({role: 'generator' as const, module_id: generator.generatorId,
            generalLabels: generator.generalLabels ?? [], schema: generator.schema})),
            ...views.map(view => ({role: 'view' as const, module_id: view.viewId, generalLabels: view.generalLabels ?? [], schema: view.schema}))],
        pairs: pairs.orderedPairs.map(({generator, view}) => ({generatorId: generator.generatorId, viewId: view.viewId}))
    })).toEqual([]);

    const topics = [...covariationRoutes.map(([prefix, viewId]) => ({prefix, viewId, generatorId: legacyId, sourceTargets: covariationSource})),
        ...proportionalityRoutes.map(([prefix, viewId]) => ({prefix, viewId, generatorId: directId, sourceTargets: proportionalitySource}))];
    const targets = topics.flatMap(({prefix, sourceTargets}) => sourceTargets.filter(({id}) => id.startsWith(`${prefix}~`)));
    expect(targets).toHaveLength(10);
    const matches = matchTargets(targets, generators, views).tuples;
    expect(matches).toHaveLength(10);
    for (const {target, generatorId, viewId, plan} of matches) {
        const topic = topics.find(({prefix}) => target.id.startsWith(`${prefix}~`))!;
        expect({generatorId, viewId}).toEqual({generatorId: topic.generatorId, viewId: topic.viewId});
        const orderedPair = viewId === 'algebra-proportional-graph-interpretation' || viewId === 'algebra-covariation-table-graph';
        expect(plan.viewLabels.includes(Area.OrderedCoordinatePair)).toBe(orderedPair);
        if (generatorId !== directId) continue;
        const legacyGenerator = generators.find(generator => generator.generatorId === legacyId)!;
        const view = views.find(candidate => candidate.viewId === viewId)!;
        if (viewId !== modelView) expect(matchesTarget(target.labels, legacyGenerator, view))
            .toEqual({matched: false, reason: 'incompatible-type'});
        const draw = generatePlannedDraw({generator: new DirectProportionRelationsGenerator(), viewSchema: view.schema,
            plan, seed: 56, attempt: 1, sampleKey: `${target.id}#${generatorId}#${viewId}#train#question#inst:0`});
        expect(isDirectProportionCovariationProblem(draw.stub?.data)).toBe(true);
        expect(draw.stub?.labels).not.toContain(Area.OrderedCoordinatePair);
        expect(draw.labels.includes(Area.OrderedCoordinatePair)).toBe(orderedPair);
        expect(assessLabelDependencyCoverage({kind: 'sample', generatorId, viewId, labels: draw.labels,
            resolvedAreas: draw.resolvedAreas}).failures).toEqual([]);
    }
});
