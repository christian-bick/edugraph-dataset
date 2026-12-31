import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import type {PlaneMeasurementObject} from '../../../types/plane-measurement-scene.ts';
import {isPlaneMeasurementSceneProblem} from '../../../types/problem-guards/plane-measurement-scene.ts';
import {PlaneMeasurementScenesGenerator} from './generator.ts';

const generator = new PlaneMeasurementScenesGenerator();

it.each(['rectangle', 'triangle', 'circle'] as const)('builds exact, varied %s measurement scenes', figure => {
    const records = new Set<string>();
    const triangleKinds = new Set<number>();
    for (let seed = 0; seed < 144; seed++) {
        for (const goal of ['region', 'boundary'] satisfies PlaneMeasurementObject[]) {
            setSeed(seed);
            const {data} = generator.generate({scene: {figure, goal}});
            setSeed(seed);
            expect(generator.generate({scene: {figure, goal}}).data).toEqual(data);
            expect(isPlaneMeasurementSceneProblem(data)).toBe(true);
            expect(data.geometry.figure).toBe(figure);
            expect(data.goal).toBe(goal);
            expect(data.lengthUnit).toBe('cm');
            if (data.geometry.figure === 'triangle') {
                const [a, b, c] = [...data.geometry.sides].sort((a, b) => a - b);
                triangleKinds.add(Math.sign(a! ** 2 + b! ** 2 - c! ** 2));
            }
            records.add(JSON.stringify(data.geometry));
        }
    }
    expect(records.size).toBeGreaterThan(20);
    if (figure === 'triangle') expect(triangleKinds).toEqual(new Set([-1, 0, 1]));
});

it('rejects unknown shapes, objects and missing configurations', () => {
    expect(() => generator.generate({})).toThrow('scene');
    expect(() => generator.generate({scene: {figure: 'circle', goal: 'edges' as 'boundary'}})).toThrow('target measurement');
    expect(() => generator.generate({scene: {figure: 'square' as 'rectangle', goal: 'boundary'}})).toThrow('rectangle, triangle or circle');
});
