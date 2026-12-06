import {fileURLToPath} from 'node:url';
import {expect, it} from 'vitest';
import {buildCompatibleModulePairIndex, matchesTarget, matchTargets} from '../../lib/matching.ts';
import {loadGeneratorModelCatalog, loadViewModelCatalog} from '../../lib/model-catalog.ts';
import {isProblemTypeCompatible} from '../../lib/type-parser.ts';
import {spec as comparativeChanceSource} from '../../spec/ccss/grade-07.ts';

const routes = [
    ['7.SP.B.3-assess-distribution-overlap', 'sample-distribution-overlap', 'distribution-overlap', 'DistributionOverlapProblem'],
    ['7.SP.B.4-infer-population-difference', 'comparative-samples', 'comparative-population-inference', 'IndependentPopulationComparisonProblem'],
    ['7.SP.C.5-interpret-event-likelihood', 'chance-likelihood', 'event-likelihood-interpretation', 'ChanceLikelihoodInterpretationProblem'],
    ['7.SP.C.5-order-event-likelihoods', 'chance-event-order', 'event-likelihood-order', 'ChanceLikelihoodOrderProblem'],
    ['7.SP.C.6-estimate-event-probability', 'chance-frequency-estimate', 'frequency-probability-estimate', 'ChanceFrequencyEstimateProblem'],
    ['7.SP.C.6-predict-relative-frequency', 'chance-process', 'probability-frequency-prediction', 'ChanceModelFrequencyProblem'],
    ['7.SP.C.7a-develop-uniform-model', 'uniform-chance-model', 'uniform-model-construction', 'UniformChanceModelProblem'],
    ['7.SP.C.7a-use-uniform-model', 'uniform-chance-event', 'uniform-event-probability', 'UniformChanceEventProbabilityProblem'],
    ['7.SP.C.7b-develop-empirical-model', 'chance-process', 'empirical-model-construction', 'ChanceModelFrequencyProblem'],
    ['7.SP.C.7b-assess-model-agreement', 'chance-process', 'probability-model-agreement', 'ChanceModelFrequencyProblem'],
    ['7.SP.C.7b-explain-model-discrepancy', 'chance-process', 'probability-model-discrepancy', 'ChanceModelFrequencyProblem']
] as const;

it('matches only the exact mathematical contracts and retains every Grade 7 target pair', async () => {
    const generatorIds = [...new Set(routes.map(([, generator]) => generator))];
    const [generators, views] = await Promise.all([
        loadGeneratorModelCatalog(undefined, undefined, new Map(generatorIds.map(id =>
            [id, fileURLToPath(new URL(`./${id}/spec.ts`, import.meta.url))]))),
        loadViewModelCatalog(undefined, undefined, new Map(routes.map(([, , id]) =>
            [id, fileURLToPath(new URL(`../../visuals/views/statistics/${id}/spec.ts`, import.meta.url))])))
    ]);
    const pairs = buildCompatibleModulePairIndex(generators, views);
    expect(pairs.orderedPairs.map(({generator, view}) => `${generator.generatorId}#${view.viewId}`).sort())
        .toEqual(routes.map(([, generator, view]) => `${generator}#${view}`).sort());

    const targets = comparativeChanceSource.filter(target => routes.some(([prefix]) => target.id.startsWith(`${prefix}~`)));
    expect(targets).toHaveLength(14);
    const matched = matchTargets(targets, generators, views).tuples;
    expect(matched).toHaveLength(targets.length);
    for (const [prefix, generatorId, viewId, problemType] of routes) {
        const generator = generators.find(entry => entry.generatorId === generatorId)!;
        const view = views.find(entry => entry.viewId === viewId)!;
        expect(generator.problemType).toBe(problemType);
        expect(view.problemType).toBe(problemType);
        const broad = prefix.startsWith('7.SP.B.') ? 'ComparativeSamplesProblem' : 'ChanceProcessProblem';
        for (const target of targets.filter(({id}) => id.startsWith(`${prefix}~`))) {
            expect(matched.filter(({target: row}) => row.id === target.id).map(tuple => [tuple.generatorId, tuple.viewId]))
                .toEqual([[generatorId, viewId]]);
            expect(matchesTarget(target.labels, {...generator, problemType: broad}, view))
                .toEqual({matched: false, reason: 'incompatible-type'});
        }
    }
    expect(isProblemTypeCompatible('ObservedChanceFrequencyEstimateProblem', 'ChanceFrequencyEstimateProblem')).toBe(true);
    expect(isProblemTypeCompatible('SimulatedChanceFrequencyEstimateProblem', 'ChanceFrequencyEstimateProblem')).toBe(true);
});
