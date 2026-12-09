import {Area, Scope} from 'edugraph-ts';
import {describe, expect, it} from 'vitest';
import {generateWithLabels} from '../../../lib/utils.ts';
import {PlaneTransformationRelationsGenerator} from './generator.ts';
import {spec} from './spec.ts';

describe('PlaneTransformationRelations capability resolution', () => {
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
