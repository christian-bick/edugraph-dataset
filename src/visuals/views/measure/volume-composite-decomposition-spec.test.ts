import {Ability, Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {JoinedPrismMeasuresGenerator} from '../../../generators/measurement/joined-prism-measures/generator.ts';
import {spec as joined, JoinedPrismMeasuresGeneratorSchema as joinedSchema} from '../../../generators/measurement/joined-prism-measures/spec.ts';
import {VolumeCompositePrismsGenerator} from '../../../generators/measurement/volume-composite-prisms/generator.ts';
import {spec as rectangular, VolumeCompositePrismsGeneratorSchema as rectangularSchema} from '../../../generators/measurement/volume-composite-prisms/spec.ts';
import {assessLabelDependencyCoverage} from '../../../lib/label-dependency-coverage.ts';
import {matchTargets, type GeneratorMatchInfo, type ViewMatchInfo} from '../../../lib/matching.ts';
import {capabilitySatisfies} from '../../../lib/ontology.ts';
import {generatePlannedDraw} from '../../../lib/planned-generation.ts';
import {spec as rectangularVolumeSource} from '../../../spec/ccss/grade-05.ts';
import {implementationTodos, spec as prismaticMeasureSource} from '../../../spec/ccss/grade-07.ts';
import type {AnyGeneratorSpec} from '../../../types/generator-spec.ts';
import {type ConfigSchema, extractSchemaLabels} from '../../../types/schema.ts';
import type {AnyViewSpec} from '../../../types/view-spec.ts';
import {spec as decompositionStory, VolumeCompositeDecompositionStoryViewSchema} from './volume-composite-decomposition-story/spec.ts';
import {spec as decomposition, VolumeCompositeDecompositionViewSchema} from './volume-composite-decomposition/spec.ts';
import {spec as execution, VolumeCompositeExecutionViewSchema} from './volume-composite-execution/spec.ts';
import {spec as story, VolumeCompositeStoryViewSchema} from './volume-composite-story/spec.ts';

const rectangularType = 'CompositePrismVolumeProblem', joinedType = 'JoinedPrismMeasuresProblem';
const generatorModel = (spec: AnyGeneratorSpec, schema: ConfigSchema, problemType: string): GeneratorMatchInfo =>
    ({generatorId: spec.generatorId, spec, labels: [...(spec.generalLabels ?? []), ...extractSchemaLabels(schema)], schema, problemType});
const viewModel = (spec: AnyViewSpec, schema: ConfigSchema, problemType: string, acceptedProblemTypes: string[]): ViewMatchInfo =>
    ({viewId: spec.viewId, spec, supportedLabels: [...(spec.generalLabels ?? []), ...extractSchemaLabels(schema)], schema, problemType, acceptedProblemTypes});

const generators = [generatorModel(rectangular, rectangularSchema, rectangularType), generatorModel(joined, joinedSchema, joinedType)];
const oldViews = [viewModel(execution, VolumeCompositeExecutionViewSchema, rectangularType, [rectangularType]),
    viewModel(story, VolumeCompositeStoryViewSchema, rectangularType, [rectangularType])];
const newViews = [viewModel(decomposition, VolumeCompositeDecompositionViewSchema, 'CompositeVolumeDecompositionProblem', [rectangularType, joinedType]),
    viewModel(decompositionStory, VolumeCompositeDecompositionStoryViewSchema, 'CompositeVolumeDecompositionProblem', [rectangularType, joinedType])];
const volume = [...prismaticMeasureSource, ...implementationTodos].filter(({id}) => id.startsWith('7.G.B.6-measure-prism-volume~'));
const surface = [...prismaticMeasureSource, ...implementationTodos].filter(({id}) => id.startsWith('7.G.B.6-measure-exterior-surface-area~'));
const rectangularVolumeTargets = rectangularVolumeSource.filter(({id}) => id.startsWith('5.MD.C.5c-composite-volume~'));

it('preserves both existing Grade 5 rectangular composite routes and the calculation evidence mode', () => {
    expect(rectangularVolumeTargets).toHaveLength(2);
    const baseline = matchTargets(rectangularVolumeTargets, [generators[0]!], oldViews).tuples;
    expect(baseline.map(row => row.viewId).sort()).toEqual([execution.viewId, story.viewId].sort());
    const observed = matchTargets(rectangularVolumeTargets, generators, [...oldViews, ...newViews]).tuples;
    expect(observed).toEqual(baseline);
    for (const {target, plan, viewId} of observed) {
        const viewSchema = oldViews.find(entry => entry.viewId === viewId)!.schema!;
        const draw = generatePlannedDraw({generator: new VolumeCompositePrismsGenerator(), viewSchema, plan, seed: 12, attempt: 1,
            sampleKey: `${target.id}#${rectangular.generatorId}#${viewId}#train#question#inst:0`});
        expect(draw.stub?.data).toHaveProperty('calculationEvidence');
        expect(draw.labels).not.toContain(Ability.VisualDecomposition);
    }
});

it('gives both broad Prism routes their old rectangular producer and the joined triangular alternative', () => {
    expect(capabilitySatisfies(Area.RectangularPrism, Area.Prism)).toBe(true);
    expect(volume).toHaveLength(8);
    const routes = matchTargets(volume, generators, [...oldViews, ...newViews]).tuples;
    expect(routes).toHaveLength(6);
    for (const target of volume) {
        const expected = !target.labels.includes(Area.ShapeDecomposition) ? []
            : target.labels.includes(Area.Cube) ? [joined.generatorId] : [joined.generatorId, rectangular.generatorId].sort();
        const matching = routes.filter(row => row.target.id === target.id);
        expect(matching.map(row => row.generatorId).sort()).toEqual(expected);
        for (const {generatorId, plan, viewId} of matching) {
            expect(viewId).toBe(target.labels.includes(Ability.TextualReception) ? decompositionStory.viewId : decomposition.viewId);
            const generator = generatorId === rectangular.generatorId ? new VolumeCompositePrismsGenerator() : new JoinedPrismMeasuresGenerator();
            const viewSchema = newViews.find(entry => entry.viewId === viewId)!.schema!;
            const draw = generatePlannedDraw({generator, viewSchema, plan, seed: 92, attempt: 1,
                sampleKey: `${target.id}#${generatorId}#${viewId}#train#question#inst:0`});
            expect(draw.labels).toContain(Ability.VisualDecomposition);
            expect(assessLabelDependencyCoverage({kind: 'sample', generatorId, viewId, labels: draw.labels, resolvedAreas: draw.resolvedAreas}).failures).toEqual([]);
        }
    }
});

it('keeps joined surface-area tasks out of every composite volume route', () => {
    expect(surface).toHaveLength(8);
    expect(matchTargets(surface, generators, [...oldViews, ...newViews]).tuples).toEqual([]);
});
