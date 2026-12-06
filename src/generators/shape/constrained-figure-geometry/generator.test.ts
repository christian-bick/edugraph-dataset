import {describe, expect, it} from 'vitest';
import {getRandomState, setSeed} from '../../../lib/random.ts';
import {isConstrainedFigureDrawingProblem} from '../../../types/problem-guards/constrained-figure-drawing.ts';
import {ConstrainedFigureGeometryGenerator, constructCircle, constructTrapezoid, constructTriangle} from './generator.ts';

describe('constrained figure drawing frame', () => {
    it('satisfies exact side, length, angle and center conditions across its finite domain', () => {
        for (let base = 4; base <= 9; base++) for (let height = 3; height <= 7; height++) {
            const data = constructTriangle(base, height);
            expect(isConstrainedFigureDrawingProblem(data)).toBe(true);
            if (data.form !== 'triangle') throw new Error('Expected triangle');
            const [a, b, c] = data.frame.vertices;
            expect((b.x - a.x) ** 2 + (b.y - a.y) ** 2).toBe(base ** 2);
            expect((c.x - a.x) ** 2 + (c.y - a.y) ** 2).toBe(height ** 2);
            expect((b.x - a.x) * (c.x - a.x) + (b.y - a.y) * (c.y - a.y)).toBe(0);
        }
        for (let bottom = 6; bottom <= 10; bottom++) for (let top = 2; top <= bottom - 2; top++) for (let height = 3; height <= 7; height++) {
            const data = constructTrapezoid(bottom, top, height);
            expect(isConstrainedFigureDrawingProblem(data)).toBe(true);
            if (data.form !== 'right-trapezoid') throw new Error('Expected trapezoid');
            const [a, b, c, d] = data.frame.vertices;
            expect((b.x - a.x) * (c.y - d.y) - (b.y - a.y) * (c.x - d.x)).toBe(0);
            expect((b.x - a.x) * (d.x - a.x) + (b.y - a.y) * (d.y - a.y)).toBe(0);
            expect([b.x - a.x, c.x - d.x, d.y - a.y]).toEqual([bottom, top, height]);
        }
        for (let radius = 2; radius <= 12; radius++) {
            const data = constructCircle(radius);
            expect(isConstrainedFigureDrawingProblem(data)).toBe(true);
            if (data.form !== 'circle') throw new Error('Expected circle');
            const {center, radiusPoint} = data.frame;
            expect((center.x - radiusPoint.x) ** 2 + (center.y - radiusPoint.y) ** 2).toBe(radius ** 2);
        }
    });

    it('rejects invalid measurements and inconsistent exact evidence', () => {
        expect(isConstrainedFigureDrawingProblem(constructCircle(0))).toBe(false);
        expect(isConstrainedFigureDrawingProblem(constructCircle(50))).toBe(false);
        expect(isConstrainedFigureDrawingProblem(constructTrapezoid(6, 6, 4))).toBe(false);
        expect(isConstrainedFigureDrawingProblem(constructTriangle(3, -1))).toBe(false);
        expect(isConstrainedFigureDrawingProblem(constructTriangle(9, 8))).toBe(false);
        const valid = constructCircle(4);
        expect(isConstrainedFigureDrawingProblem({...valid, givens: {radius: 5}})).toBe(false);
        expect(isConstrainedFigureDrawingProblem({...valid, profile: 'triangle-classification'})).toBe(false);
    });

    it.each(['triangle', 'right-trapezoid', 'circle'] as const)('generates replayable %s drawings', form => {
        const gen = new ConstrainedFigureGeometryGenerator();
        for (let seed = 0; seed < 30; seed++) {
            setSeed(seed);
            const first = gen.generate({form});
            const state = getRandomState();
            expect(Object.keys(first)).toEqual(['data']);
            expect(first.data.form).toBe(form);
            expect(isConstrainedFigureDrawingProblem(first.data)).toBe(true);
            setSeed(seed);
            expect(gen.generate({form})).toEqual(first);
            expect(getRandomState()).toBe(state);
        }
        expect(() => gen.generate({})).toThrow();
    });
});
