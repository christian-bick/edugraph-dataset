import {fileURLToPath} from 'node:url';
import {Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {finalizeAnnotationLabels} from '../../../lib/final-annotations.ts';
import {buildCompatibleModulePairIndex, matchTargets} from '../../../lib/matching.ts';
import {loadGeneratorModelCatalog, loadViewModelCatalog} from '../../../lib/model-catalog.ts';
import {generatePlannedDraw} from '../../../lib/planned-generation.ts';
import {spec as affineModelSource} from '../../../spec/ccss/grade-08.ts';
import {spec as equationTargets} from '../../../spec/ccss/highschool-a-ced.ts';
import {spec as growthTargets} from '../../../spec/ccss/highschool-f-le.ts';
import {isSignedAffineQuantityProblem} from '../../../types/problem-guards/functions-and-bivariate-statistics.ts';
import {isSignedProportionalLineProblem} from '../../../types/problem-guards/signed-proportional-line.ts';
import {SignedProportionalLineGenerator} from '../signed-proportional-line/generator.ts';
import {SignedAffineQuantityGenerator} from './generator.ts';

const affineId = 'signed-affine-quantity';
const proportionalId = 'signed-proportional-line';
const legacyViews = [
    'algebra-dependent-equation-model', 'algebra-covariation-interpretation', 'algebra-covariation-table-graph',
    'algebra-proportional-graph-interpretation', 'proportionality-constant-identification'
];
const signedAffineViews = [
    'signed-affine-model-construction', 'affine-parameter-interpretation',
    'affine-parameter-determination', 'affine-parameter-determination-from-pairs'
];
const signedProportionalViews = ['proportional-line-graphing', 'proportional-unit-rate-slope'];

it('selects a bare equation for graphing and keeps the requested F-LE parameter and modeling evidence', async () => {
    const graph = 'algebra-relation-scaled-graph';
    const viewIds = [graph, 'growth-rule-construction', 'signed-affine-model-construction', 'symbolic-affine-parameter-interpretation'];
    const [generators, views] = await Promise.all([
        loadGeneratorModelCatalog(undefined, undefined, new Map([[affineId, fileURLToPath(new URL('./spec.ts', import.meta.url))]])),
        loadViewModelCatalog(undefined, undefined, new Map(viewIds.map(id =>
            [id, fileURLToPath(new URL(`../../../visuals/views/operations/${id}/spec.ts`, import.meta.url))])))
    ]);
    const targets = [
        ...equationTargets.filter(target => target.id === 'A-CED.A.2-graph-quantity-relationship~be2d02fb'),
        ...growthTargets.filter(target => target.labels.includes(Area.AffineExpressionDependence)
            && /^(F-LE\.A\.2-construct-linear|F-LE\.B\.5-interpret-model-parameters)/.test(target.id))
    ];
    expect(targets).toHaveLength(7);
    const {tuples} = matchTargets(targets, generators, views);
    for (const target of targets) {
        const matches = tuples.filter(tuple => tuple.target.id === target.id);
        expect(matches).toHaveLength(1);
        const {plan, viewId} = matches[0]!;
        const viewSchema = views.find(view => view.viewId === viewId)!.schema;
        const expectedSource = viewId === graph ? 'signed-equation'
            : target.labels.includes(Area.AlgebraicModeling) ? 'signed-model' : 'signed-parameters';
        for (const seed of [1379889392, 168372074]) {
            const draw = generatePlannedDraw({generator: new SignedAffineQuantityGenerator(), viewSchema, plan, seed, attempt: 1,
                sampleKey: [target.id, affineId, viewId, 'val', 'solution', 'inst:0'].join('#')});
            expect(draw.stub?.data).toHaveProperty('source', expectedSource);
            expect(draw.labels.includes(Area.FunctionValueAtZero)).toBe(target.labels.includes(Area.FunctionValueAtZero));
            if (viewId === graph) {
                expect(draw.labels).toEqual(finalizeAnnotationLabels([...target.labels, Area.NumericFunction]));
                expect(draw.stub?.data).not.toHaveProperty('relation.slope', 0);
            }
        }
    }
});

it('routes every signed Grade 8 affine or proportional target without exposing its payload to legacy views', async () => {
    const generatorIds = ['algebra-covariation', 'direct-proportion-relations', affineId, proportionalId];
    const viewIds = [...legacyViews, ...signedAffineViews, ...signedProportionalViews];
    const [generators, views] = await Promise.all([
        loadGeneratorModelCatalog(undefined, undefined, new Map(generatorIds.map(id =>
            [id, fileURLToPath(new URL(`../${id}/spec.ts`, import.meta.url))]))),
        loadViewModelCatalog(undefined, undefined, new Map(viewIds.map(id =>
            [id, fileURLToPath(new URL(`../../../visuals/views/operations/${id}/spec.ts`, import.meta.url))])))
    ]);

    const signedPairs = buildCompatibleModulePairIndex(generators, views).orderedPairs
        .filter(({generator, view}) => generator.generatorId === affineId || generator.generatorId === proportionalId
            || signedAffineViews.includes(view.viewId) || signedProportionalViews.includes(view.viewId))
        .map(({generator, view}) => `${generator.generatorId}#${view.viewId}`);
    expect(signedPairs.sort()).toEqual([
        ...signedAffineViews.map(id => `${affineId}#${id}`), ...signedProportionalViews.map(id => `${proportionalId}#${id}`)
    ].sort());

    const targets = affineModelSource.filter(({id}) => id.startsWith('8.F.B.4-')
        || /^8\.EE\.B\.5-(graph-proportions|interpret-unit-rate-as-slope)~/.test(id));
    expect(targets).toHaveLength(9);
    const {tuples} = matchTargets(targets, generators, views);
    expect(tuples).toHaveLength(targets.length);
    for (const target of targets) {
        const matches = tuples.filter(tuple => tuple.target.id === target.id);
        expect(matches).toHaveLength(1);
        const {generatorId, viewId, plan} = matches[0]!;
        const annotationExtras: string[] = [Area.Equation];
        if (target.id.startsWith('8.EE.B.5-')) {
            expect(generatorId).toBe(proportionalId);
            expect(viewId).toBe(target.labels.includes(Area.LineGraphing) ? 'proportional-line-graphing' : 'proportional-unit-rate-slope');
            annotationExtras.push(Area.NumericFunction, Area.Slope);
        } else {
            expect(generatorId).toBe(affineId);
            if (target.id.startsWith('8.F.B.4-construct')) {
                expect(viewId).toBe('signed-affine-model-construction');
                annotationExtras.push(Scope.ArabicNumerals);
            } else if (target.id.startsWith('8.F.B.4-interpret')) {
                expect(viewId).toBe('affine-parameter-interpretation');
            } else {
                expect(viewId).toBe(target.labels.includes(Area.OrderedCoordinatePair)
                    ? 'affine-parameter-determination-from-pairs' : 'affine-parameter-determination');
            }
        }
        const viewSchema = views.find(view => view.viewId === viewId)!.schema;
        const draw = generatePlannedDraw({
            generator: generatorId === affineId ? new SignedAffineQuantityGenerator() : new SignedProportionalLineGenerator(),
            viewSchema, plan, seed: 56, attempt: 1,
            sampleKey: `${target.id}#${generatorId}#${viewId}#train#question#inst:0`
        });
        expect(draw.labels).toEqual(finalizeAnnotationLabels([...target.labels, ...annotationExtras]));
        if (generatorId === proportionalId) {
            expect(isSignedProportionalLineProblem(draw.stub?.data)).toBe(true);
        } else {
            expect(isSignedAffineQuantityProblem(draw.stub?.data)).toBe(true);
            expect(draw.stub?.data).toHaveProperty('source', viewId === 'signed-affine-model-construction'
                ? 'signed-model' : 'signed-parameters');
        }
    }
});
