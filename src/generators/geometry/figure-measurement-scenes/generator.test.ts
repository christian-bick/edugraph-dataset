import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {angleFromSideRatio, exactSideValue, isFigureMeasurementSceneProblem, ratioSides} from '../../../types/problem-guards/figure-measurement-scene.ts';
import {FigureMeasurementScenesGenerator} from './generator.ts';

const generator = new FigureMeasurementScenesGenerator();
const ratios = ['sine', 'cosine', 'tangent'] as const;
const cases = [
    {method: 'pythagorean', goal: 'length'}, {method: 'similarity', goal: 'length'}, {method: 'similarity', goal: 'angle'},
    ...ratios.flatMap(ratio => [{method: 'trigonometry', ratio, goal: 'length'}, {method: 'trigonometry', ratio, goal: 'angle'}] as const)
] as const;

it.each(cases)('draws exact geometry and an agreeing tool reading for %j', scene => {
    const seen = new Set<string>();
    for (let seed = 0; seed < 100; seed++) {
        setSeed(seed);
        const {data} = generator.generate({scene});
        setSeed(seed);
        expect(generator.generate({scene}).data).toEqual(data);
        expect(isFigureMeasurementSceneProblem(data)).toBe(true);
        expect(data.goal.kind).toBe(scene.goal);
        expect(data.method).toBe(scene.method);
        const {adjacent, opposite, hypotenuse} = data.triangle.sides;
        expect(exactSideValue(adjacent) ** 2 + exactSideValue(opposite) ** 2).toBeCloseTo(exactSideValue(hypotenuse) ** 2, 8);
        if (data.goal.kind === 'length') expect(data.goal.toolValue).toBeCloseTo(exactSideValue(data.goal.exact), 10);
        else expect(data.goal.toolValue).toBeCloseTo(data.goal.degrees, 10);
        if (data.method === 'similarity') {
            expect(data.image.sides.adjacent.coefficient).toBe(adjacent.coefficient * data.scale);
            expect(data.image.angleDegrees).toBe(data.triangle.angleDegrees);
        }
        if (data.method === 'trigonometry' && data.goal.kind === 'angle') {
            expect(data.goal.degrees).toBeCloseTo(angleFromSideRatio(data.triangle, data.ratio), 10);
        }
        if (data.method === 'trigonometry' && data.goal.kind === 'length') {
            expect(data.goal.side).toBe(ratioSides[data.ratio][0]);
            expect([30, 45, 60]).toContain(data.triangle.angleDegrees);
        }
        seen.add(JSON.stringify(data));
    }
    expect(seen.size).toBeGreaterThan(22);
});

it('rejects missing and unsupported scene configurations', () => {
    expect(() => generator.generate({})).toThrow('scene');
    expect(() => generator.generate({scene: {method: 'similarity', goal: 'area' as 'angle'}})).toThrow('length or angle');
    expect(() => generator.generate({scene: {method: 'trigonometry', ratio: 'secant' as 'sine', goal: 'angle'}})).toThrow('sine, cosine or tangent');
    expect(() => generator.generate({scene: {method: 'unknown' as 'pythagorean', goal: 'length'}})).toThrow('geometric derivation');
});
