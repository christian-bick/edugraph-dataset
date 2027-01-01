import {expect, it} from 'vitest';
import {GeneratorValidationError} from '../../../lib/errors.ts';
import {setSeed} from '../../../lib/random.ts';
import {isSolidRigidMotionProblem, moveMarkedSolid, moveSolidPoint} from '../../../types/problem-guards/solid-rigid-motion.ts';
import type {MarkedMotionSolid, SolidMotionPoint, SolidRigidMotion} from '../../../types/solid-rigid-motion.ts';
import {SolidRigidMotionsGenerator} from './generator.ts';

const generator = new SolidRigidMotionsGenerator();

it.each(['rotation', 'reflection', 'translation'] as const)('draws reproducible exact %s across the whole bounded domain', motion => {
    const variants = new Set<number | string>();
    for (let seed = 0; seed < 100; seed++) {
        setSeed(seed);
        const first = generator.generate({motion});
        setSeed(seed);
        expect(generator.generate({motion})).toEqual(first);
        const data = first.data;
        expect(data.motion.kind).toBe(motion);
        expect(isSolidRigidMotionProblem(data)).toBe(true);
        expect([...data.original.box.lengths].sort()).toEqual([...data.image.box.lengths].sort());
        const a = data.original.arrow, b = data.image.arrow;
        const oldDirection = a.tip.map((tip, index) => tip - a.tail[index]!);
        const newDirection = b.tip.map((tip, index) => tip - b.tail[index]!);
        if (data.motion.kind === 'rotation') {
            variants.add(data.motion.quarterTurn);
            expect(newDirection).toEqual([-data.motion.quarterTurn * oldDirection[1]! || 0,
                data.motion.quarterTurn * oldDirection[0]! || 0, 0]);
        } else if (data.motion.kind === 'reflection') {
            variants.add(data.motion.axis);
            expect(newDirection).toEqual(oldDirection.map(direction => -direction || 0));
        } else {
            variants.add(data.motion.displacement.join(','));
            expect(newDirection).toEqual(oldDirection);
        }
    }
    expect(variants.size).toBeGreaterThanOrEqual(2);
});

it.each([
    [{kind: 'rotation', axisThrough: [1, -2], quarterTurn: 1}, [-4, 1, 2]],
    [{kind: 'rotation', axisThrough: [1, -2], quarterTurn: -1}, [6, -5, 2]],
    [{kind: 'reflection', axis: 'x', coordinate: 1}, [-2, 3, 2]],
    [{kind: 'reflection', axis: 'y', coordinate: -2}, [4, -7, 2]],
    [{kind: 'translation', displacement: [-4, 5, 3]}, [0, 8, 5]]
] satisfies Array<[SolidRigidMotion, SolidMotionPoint]>)('moves both the arrow and solid by %j', (motion, image) => {
    const model = {box: {origin: [3, 2, 0], lengths: [4, 3, 2]}, arrow: {tail: [4, 3, 2], tip: [6, 3, 2]}} as const;
    expect(moveSolidPoint([4, 3, 2], motion)).toEqual(image);
    const result = moveMarkedSolid(model, motion);
    const corners = [3, 7].flatMap(x => [2, 5].flatMap(y => [0, 2].map(z => moveSolidPoint([x, y, z], motion))));
    for (const [index, minimum] of result.box.origin.entries()) {
        const axis = corners.map(point => point[index]!);
        expect(minimum).toBe(Math.min(...axis));
        expect(minimum + result.box.lengths[index]!).toBe(Math.max(...axis));
    }
    expect(result.arrow.tail).toEqual(image);
});

it('rejects unsupported movement requests', () => {
    expect(() => generator.generate({})).toThrow(GeneratorValidationError);
    expect(() => generator.generate({motion: 'dilation' as 'translation'})).toThrow(GeneratorValidationError);
});

it('rejects invalid coordinates, motion parameters, or image evidence', () => {
    const original: MarkedMotionSolid = {box: {origin: [3, 2, 0], lengths: [4, 3, 2]}, arrow: {tail: [4, 3, 2], tip: [6, 3, 2]}};
    const motion = {kind: 'translation', displacement: [-4, 5, 3]} as const;
    const valid = {kind: 'solid-rigid-motion', original, motion, image: moveMarkedSolid(original, motion)} as const;
    expect(isSolidRigidMotionProblem(valid)).toBe(true);
    for (const data of [
        null, {kind: 'other'}, {...valid, motion: {kind: 'other'}}, {...valid, motion: {kind: 'translation', displacement: [0, 0, 0]}},
        {...valid, motion: {kind: 'rotation', axisThrough: [1], quarterTurn: 1}},
        {...valid, motion: {kind: 'rotation', axisThrough: [1, 0], quarterTurn: 2}},
        {...valid, motion: {kind: 'reflection', axis: 'z', coordinate: 0}},
        {...valid, original: null}, {...valid, original: {box: original.box}},
        {...valid, original: {...original, box: {...original.box, lengths: [0, 1, 2]}}},
        {...valid, original: {...original, arrow: {...original.arrow, tail: [4, 3, 1]}}},
        {...valid, original: {...original, arrow: {...original.arrow, tip: [5, 3, 2]}}},
        {...valid, image: original}, {...valid, image: {...valid.image, arrow: {...valid.image.arrow, tip: [0, 9, 5]}}}
    ]) expect(isSolidRigidMotionProblem(data)).toBe(false);
});
