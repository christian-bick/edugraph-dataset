import {describe, expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {isDimensionedSolidModelProblem} from '../../../types/problem-guards/dimensioned-solid-model.ts';
import type {NetScalar} from '../../../types/problems.ts';
import {DimensionedSolidModelsGenerator} from './generator.ts';

const generator = new DimensionedSolidModelsGenerator();
const n = ({numerator, denominator}: NetScalar) => numerator / denominator;
const counts = {
    'rectangular-prism': [8, 12, 6],
    'triangular-prism': [6, 9, 5],
    'rectangular-pyramid': [5, 8, 5],
    'triangular-pyramid': [4, 6, 4]
} as const;

describe('dimensioned solids', () => {
    it.each(['prism', 'pyramid'] as const)('certifies vertex, edge, face, base and height evidence for the %s family', family => {
        const signatures = new Set<string>(), shapes = new Set<string>(), heights = new Set<number>();
        for (let seed = 0; seed < 144; seed++) {
            setSeed(seed);
            const {data} = generator.generate({family});
            expect(isDimensionedSolidModelProblem(data)).toBe(true);
            expect(data.solidKind.endsWith(family)).toBe(true);
            const {solid} = data;
            expect([solid.vertices.length, solid.edges.length, solid.faces.length]).toEqual(counts[data.solidKind]);
            expect(data.baseFaceIds).toHaveLength(family === 'prism' ? 2 : 1);
            const rise = n(data.elevation.rise);
            const base = solid.faces.find(face => face.faceId === data.baseFaceIds[0])!;
            expect(base.vertexIds.map(id => n(solid.vertices.find(vertex => vertex.vertexId === id)!.point.z))).toEqual(Array(base.vertexIds.length).fill(0));
            expect(Math.max(...solid.vertices.map(vertex => n(vertex.point.z)))).toBe(rise);
            for (const edge of solid.edges) {
                const [a, b] = edge.vertexIds.map(id => solid.vertices.find(vertex => vertex.vertexId === id)!.point);
                expect(n(edge.lengthSquared)).toBe((n(a!.x) - n(b!.x)) ** 2 + (n(a!.y) - n(b!.y)) ** 2 + (n(a!.z) - n(b!.z)) ** 2);
                for (const incident of edge.incidences) {
                    const {vertexIds} = solid.faces.find(face => face.faceId === incident.faceId)!;
                    expect([vertexIds[incident.edgeIndex], vertexIds[(incident.edgeIndex + 1) % vertexIds.length]].sort())
                        .toEqual([...edge.vertexIds].sort());
                }
            }
            signatures.add(JSON.stringify(data));
            shapes.add(data.solidKind);
            heights.add(rise);
        }
        expect(signatures.size).toBeGreaterThan(55);
        expect(shapes.size).toBe(2);
        expect(heights.size).toBe(6);
    });

    it('replays the exact model and rejects missing or unsupported profiles', () => {
        expect(() => generator.generate({} as never)).toThrow('Required field "family"');
        expect(() => generator.generate({family: 'cylinder'} as never)).toThrow('Choose a prism or a pyramid');
        setSeed(54);
        const first = generator.generate({family: 'pyramid'});
        setSeed(54);
        expect(generator.generate({family: 'pyramid'})).toEqual(first);
    });

    it('rejects invalid bases, detached apex and incorrect stick lengths', () => {
        const {data} = generator.generate({family: 'pyramid'});
        expect(isDimensionedSolidModelProblem({...data, baseFaceIds: ['missing']})).toBe(false);
        expect(isDimensionedSolidModelProblem({...data, elevation: {...data.elevation, vertexId: 'A'}})).toBe(false);
        expect(isDimensionedSolidModelProblem({...data, elevation: {...data.elevation, rise: {numerator: 1, denominator: 1}}})).toBe(false);
        const [edge, ...rest] = data.solid.edges;
        expect(isDimensionedSolidModelProblem({...data, solid: {...data.solid,
            edges: [{...edge, lengthSquared: {numerator: 1, denominator: 1}}, ...rest]}})).toBe(false);
    });
});
