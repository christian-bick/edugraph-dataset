import {describe, expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {compass, landmarkRouteCells, rotateGridPoint} from '../../../types/landmark-layout.ts';
import {LandmarkLayoutsGenerator} from './generator.ts';

const generator = new LandmarkLayoutsGenerator();

describe('park map domain and reference frames', () => {
    it('replays a coherent route and rotated view for every selected orientation', () => {
        const headings = new Set<string>();
        const turns = new Set<string>();
        const rotated = new Set<number>();
        const targets = new Set<string>();
        const destinations = new Set<string>();
        for (let seed = 0; seed < 100; seed++) {
            setSeed(seed);
            const {data} = generator.generate();
            const {route, landmarks, comparison, size} = data;
            headings.add(route.facing);
            turns.add(route.turn);
            rotated.add(comparison.clockwiseQuarterTurns);
            targets.add(comparison.target);
            destinations.add(route.destination);
            expect(new Set(Object.values(landmarks).map(point => point.join(','))).size).toBe(6);
            expect(route.visited[0]).toEqual(landmarks[route.start]);
            expect(route.visited.at(-1)).toEqual(landmarks[route.destination]);
            expect(route.visited).toEqual(landmarkRouteCells(landmarks[route.start], route));
            expect(route.visited).toHaveLength(1 + route.firstDistance + route.secondDistance);
            expect(comparison.candidates).toContain(comparison.target);
            expect(new Set([...comparison.candidates, ...comparison.references]).size).toBe(5);
            const point = landmarks[comparison.target];
            const inRotatedFrame = rotateGridPoint(point, size, comparison.clockwiseQuarterTurns);
            expect(rotateGridPoint(inRotatedFrame, size, 4 - comparison.clockwiseQuarterTurns)).toEqual(point);
            setSeed(seed);
            expect(generator.generate().data).toEqual(data);
        }
        expect(headings).toEqual(new Set(compass));
        expect(turns).toEqual(new Set(['left', 'right']));
        expect(rotated).toEqual(new Set([1, 3]));
        expect(targets.size).toBe(3);
        expect(destinations.size).toBe(3);
    });
});
