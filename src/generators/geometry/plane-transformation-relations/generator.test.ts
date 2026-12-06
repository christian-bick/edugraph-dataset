import {describe, expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import type {GradeEightPlanePoint} from '../../../types/grade-08-geometry.ts';
import {PlaneTransformationRelationsGenerator, transformPoint} from './generator.ts';

const generator = new PlaneTransformationRelationsGenerator();
const distance = (p: GradeEightPlanePoint, q: GradeEightPlanePoint) => Math.hypot(p[0] - q[0], p[1] - q[1]);

describe('PlaneTransformationRelationsGenerator', () => {
    it('can transform a point through each canonical motion exactly', () => {
        expect(transformPoint([6, 8], {kind: 'rotation', quarterTurns: 1})).toEqual([-8, 6]);
        expect(transformPoint([6, 8], {kind: 'rotation', quarterTurns: 2})).toEqual([-6, -8]);
        expect(transformPoint([6, 8], {kind: 'rotation', quarterTurns: 3})).toEqual([8, -6]);
        expect(transformPoint([6, 8], {kind: 'reflection', axis: 'x'})).toEqual([6, -8]);
        expect(transformPoint([6, 8], {kind: 'reflection', axis: 'y'})).toEqual([-6, 8]);
        expect(transformPoint([6, 8], {kind: 'translation', offset: [1, -3]})).toEqual([7, 5]);
        expect(transformPoint([6, 8], {kind: 'dilation', scale: 0.5})).toEqual([3, 4]);
    });

    it.each(['line', 'segment', 'angle', 'parallel'] as const)('supplies repeated nondegenerate %s trials', relation => {
        setSeed(relation);
        const {data} = generator.generate({relation, motionKinds: ['reflection']});
        expect(data.trials).toHaveLength(2);
        for (const {motions, stages, correspondingMeasures} of data.trials) {
            const [source, image] = stages;
            expect(image).toEqual(source!.map(p => transformPoint(p, motions[0]!)));
            expect(correspondingMeasures[0]).toBe(correspondingMeasures[1]);
        }
    });

    it('retains the common side ratio through all stages of a nonunit similarity', () => {
        for (let seed = 0; seed < 36; seed++) {
            setSeed(`similarity-${seed}`);
            const {data} = generator.generate({relation: 'similarity',
                motionKinds: ['dilation', 'rotation', 'reflection', 'translation']});
            const trial = data.trials[0]!;
            const scale = trial.motions[0]!;
            expect(scale.kind).toBe('dilation');
            if (scale.kind !== 'dilation') throw new Error('Dilation must open this sequence');
            const start = trial.stages[0]!, end = trial.stages.at(-1)!;
            for (const [a, b] of [[0, 1], [1, 2], [0, 2]] as const) {
                expect(distance(end[a]!, end[b]!)).toBeCloseTo(scale.scale * distance(start[a]!, start[b]!));
            }
        }
    });

    it('rejects a dilation used to establish congruence', () => {
        expect(() => generator.generate({relation: 'congruence', motionKinds: ['dilation']})).toThrow();
    });

    it('rejects an empty motion sequence independently of its relation', () => {
        expect(() => generator.generate({relation: 'line', motionKinds: []} as never)).toThrow();
    });
});
