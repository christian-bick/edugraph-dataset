import {expect, it} from 'vitest';
import {DimensionedSolidModelsGenerator} from '../../../generators/shape/dimensioned-solid-models/generator.ts';
import {setSeed} from '../../../lib/random.ts';
import {prepareObliqueSolid} from './oblique-solid-projection.ts';
import {modelPoints} from './specified-solid-figures.tsx';

const generator = new DimensionedSolidModelsGenerator();

it('keeps every front-face distance and scales all perpendicular depths by the prescribed factor', () => {
    const kinds = new Set<string>();
    for (const family of ['prism', 'pyramid'] as const) {
        for (let seed = 1; seed <= 12; seed++) {
            setSeed(seed * 7129);
            const {data} = generator.generate({family});
            kinds.add(data.solidKind);
            const source = new Map(modelPoints(data).map(point => [point.id, point]));
            for (const variant of [0, 1, 2, 3]) {
                const {front, ray, points, offFront} = prepareObliqueSolid(data, variant, 'test');
                expect(ray.run ** 2 + ray.rise ** 2).toBe(25);
                expect(new Set([...points.values()].map(point => `${point.x},${point.y}`)).size).toBe(source.size);
                for (const id of front.vertexIds) for (const otherId of front.vertexIds) {
                    const a = source.get(id)!, b = source.get(otherId)!;
                    const x = points.get(id)!, y = points.get(otherId)!;
                    expect(Math.hypot(x.x - y.x, x.y - y.y)).toBeCloseTo(Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z), 10);
                }
                for (const point of offFront) {
                    const projected = points.get(point.id)!;
                    expect(projected.x - point.x).toBeCloseTo(point.depth * ray.run * ray.depthScale / 5, 10);
                    expect(projected.y - point.y).toBeCloseTo(point.depth * ray.rise * ray.depthScale / 5, 10);
                    expect(Math.hypot(projected.x - point.x, projected.y - point.y)).toBeCloseTo(point.depth * ray.depthScale, 10);
                }
            }
        }
    }
    expect(kinds).toEqual(new Set(['rectangular-prism', 'triangular-prism', 'rectangular-pyramid', 'triangular-pyramid']));
});

it('classifies visibility from the outward 3D normals and hides only edges behind both incident faces', () => {
    for (const family of ['prism', 'pyramid'] as const) {
        for (let seed = 1; seed <= 10; seed++) {
            setSeed(seed * 7927);
            const {data} = generator.generate({family});
            const drawing = prepareObliqueSolid(data, seed, 'test');
            const source = new Map(modelPoints(data).map(point => [point.id, point]));
            const tipId = drawing.front.vertexIds.find(id => id !== 'A' && id !== 'B')!;
            const tip = source.get(tipId)!;
            const size = Math.hypot(tip.y, tip.z);
            const toward = {
                x: drawing.ray.run * drawing.ray.depthScale / 5,
                y: (drawing.ray.rise * drawing.ray.depthScale / 5 * tip.y - tip.z) / size,
                z: (drawing.ray.rise * drawing.ray.depthScale / 5 * tip.z + tip.y) / size
            };
            for (const face of drawing.faces) {
                const [a, b, c] = face.vertexIds.map(id => source.get(id)!);
                const x = [b!.x - a!.x, b!.y - a!.y, b!.z - a!.z];
                const y = [c!.x - a!.x, c!.y - a!.y, c!.z - a!.z];
                const dot = toward.x * (x[1]! * y[2]! - x[2]! * y[1]!) +
                    toward.y * (x[2]! * y[0]! - x[0]! * y[2]!) + toward.z * (x[0]! * y[1]! - x[1]! * y[0]!);
                expect(Math.abs(dot)).toBeGreaterThan(1e-8);
                expect(face.visible).toBe(dot > 0);
            }
            const hidden = new Set(drawing.faces.filter(face => !face.visible).map(face => face.faceId));
            expect(hidden.size).toBeGreaterThan(0);
            for (const edge of drawing.edges) {
                expect(edge.visible).toBe(!edge.incidences.every(pair => hidden.has(pair.faceId)));
            }
        }
    }
});
