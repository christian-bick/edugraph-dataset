import {Area, Scope} from 'edugraph-ts';
import {describe, expect, it} from 'vitest';
import {planModelCompatibility} from '../../../lib/model-compatibility.ts';
import {generatePlannedDraw} from '../../../lib/planned-generation.ts';
import {generateWithLabels} from '../../../lib/utils.ts';
import {implementationTodos, spec as activeTargets} from '../../../spec/ccss/highschool-g-co.ts';
import type {PlaneTransformationProblem} from '../../../types/problems.ts';
import {spec as drawing} from '../../../visuals/views/geometry/plane-map-representation/spec.ts';
import {spec as decision} from '../../../visuals/views/geometry/plane-transformation-decision/spec.ts';
import {PlaneTransformationRelationsGenerator, transformPoint} from './generator.ts';
import {spec} from './spec.ts';

describe('PlaneTransformationRelations capability resolution', () => {
    it.each([
        ['G-CO.A.2-represent-plane-map', drawing, 'coordinates'],
        ['G-CO.B.6-decide-rigid-congruence', decision, 'congruence-decision']
    ] as const)('reports exactly the requested relations for rigid and nonrigid draws of %s', (id, view, relation) => {
        const target = [...activeTargets, ...implementationTodos].find(target => target.id.startsWith(id + '~'))!;
        const generator = new PlaneTransformationRelationsGenerator();
        const match = planModelCompatibility(target,
            {generatorId: spec.generatorId, generalLabels: spec.generalLabels, schema: generator.schema, spec},
            {viewId: view.viewId, generalLabels: view.generalLabels, schema: {}, spec: view});
        expect(match.supported).toBe(true);
        if (!match.supported) return;
        const sampleKey = [target.id, spec.generatorId, view.viewId, 'train', 'question', 'inst:0'].join('#');
        const motions = new Set<string>();
        for (let i = 0; i < 32; i++) {
            const draw = generatePlannedDraw({generator, generatorSpec: spec, viewSchema: {}, viewSpec: view,
                plan: match.plan, sampleKey, attempt: 1, seed: i * 12413});
            expect(new Set(draw.labels)).toEqual(new Set(target.labels));
            const data: PlaneTransformationProblem = draw.stub!.data;
            expect(data.relation).toBe(relation);
            const trial = data.trials[0]!;
            const [motion] = trial.motions;
            expect(trial.stages[1]).toEqual(trial.stages[0]!.map(point => transformPoint(point, motion!)));
            motions.add(motion!.kind);
        }
        expect(motions).toEqual(new Set(['rotation', 'reflection', 'translation', 'dilation']));
    });

    it.each([
        [[Area.SimilarityRelation, Area.Dilation], true],
        [[Area.SimilarityRelation, Area.Reflection], false],
        [[Area.CongruenceRelation, Area.Reflection], true],
        [[Area.CongruenceRelation, Area.Dilation], false],
        [[Area.OrderedCoordinatePair, Area.Dilation], true],
        [[Area.Angle, Area.Dilation], false],
        [[Area.Line, Area.Reflection], true],
        [[Area.Line, Area.Reflection, Area.Translation], false]
    ] as const)('checks that the offered motion set preserves %s', (labels, expected) => {
        const selected = new Set<string>(labels);
        const exact = (_: string, label: string) => selected.has(label);
        const rule = spec.compatibility!.find(rule => rule.id === 'plane-motion-evidences-configured-relation')!;
        expect(rule.predicate({has: exact, exact})).toBe(expected);
    });
    it('resolves every named motion in the composite similarity variant', () => {
        const problem = generateWithLabels(new PlaneTransformationRelationsGenerator(), [
            Area.SimilarityRelation, Scope.TwoDimensional,
            Area.Dilation, Area.Rotation, Area.Reflection, Area.Translation
        ]);
        expect(problem?.data.trials[0]?.motions.map(motion => motion.kind))
            .toEqual(['dilation', 'rotation', 'reflection', 'translation']);
    });

    it('resolves both names in the measured-segment facet to the same coherent geometry', () => {
        const problem = generateWithLabels(new PlaneTransformationRelationsGenerator(), [
            Area.LineSegment, Area.MeasuringLength, Area.Translation
        ]);
        expect(problem?.data.relation).toBe('segment');
        expect(problem?.data.trials).toHaveLength(2);
    });
});
