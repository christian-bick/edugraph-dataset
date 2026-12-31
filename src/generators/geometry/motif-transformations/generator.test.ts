import {describe, expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {isMotifTransformationProblem, ornamentMotifCenter} from '../../../types/problem-guards/motif-transformations.ts';
import {MotifTransformationsGenerator} from './generator.ts';

const generator = new MotifTransformationsGenerator();

describe('motions between neighboring repeats in an ornament', () => {
    it.each(['translation', 'rotation', 'reflection'] as const)('generates exact %s examples in either direction', motion => {
        const directions = new Set<number>();
        const spacings = new Set<number>();
        for (let seed = 0; seed < 100; seed++) {
            setSeed(seed);
            const {data} = generator.generate({motion});
            expect(isMotifTransformationProblem(data)).toBe(true);
            expect(data.motion.kind).toBe(motion);
            expect(data.targetIndex).toBe(5 - data.sourceIndex);
            directions.add(data.sourceIndex);

            const [sourceX, sourceY] = ornamentMotifCenter(data.motifs[data.sourceIndex]);
            const [targetX, targetY] = ornamentMotifCenter(data.motifs[data.targetIndex]);
            expect(sourceY).toBe(targetY);
            spacings.add(Math.abs(targetX - sourceX));
            const selected = data.motion;
            if (selected.kind === 'translation') {
                expect(selected.offset).toEqual([targetX - sourceX, 0]);
            } else if (selected.kind === 'reflection') {
                expect(selected.axisX).toBe((sourceX + targetX) / 2);
            } else {
                const [cx, cy] = selected.center;
                const dx = sourceX - cx;
                const dy = sourceY - cy;
                const tx = targetX - cx;
                const ty = targetY - cy;
                expect(dx * tx + dy * ty).toBe(0);
                expect(dx * dx + dy * dy).toBe(tx * tx + ty * ty);
                expect(Math.sign(dx * ty - dy * tx)).toBe(selected.quarterTurns === 1 ? 1 : -1);
            }
        }
        expect(directions).toEqual(new Set([2, 3]));
        expect(spacings).toEqual(new Set([6, 8]));
    });

    it('replays the same repeated unit, marked positions and motion from its seed', () => {
        setSeed(42);
        const first = generator.generate({motion: 'rotation'});
        setSeed(42);
        expect(generator.generate({motion: 'rotation'})).toEqual(first);
    });

    it('requires an admitted rigid-motion profile', () => {
        expect(() => generator.generate({})).toThrow('Required field "motion"');
        expect(() => generator.generate({motion: 'dilation' as 'translation'})).toThrow('slide, turn or flip');
    });
});
