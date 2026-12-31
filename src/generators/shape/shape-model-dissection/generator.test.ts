import {expect, it} from 'vitest';
import {GeneratorValidationError} from '../../../lib/errors.ts';
import {setSeed} from '../../../lib/random.ts';
import {isShapeModelDissectionProblem} from '../../../types/problem-guards/shape-model-dissection.ts';
import {ShapeModelDissectionGenerator} from './generator.ts';

const generator = new ShapeModelDissectionGenerator();

it.each(['tiles', 'cubes', 'boundary'] as const)('generates and deterministically replays %s investigations', model => {
    const seen = new Set<string>();
    for (let seed = 0; seed < 24; seed++) {
        setSeed(seed);
        const first = generator.generate({model});
        setSeed(seed);
        expect(generator.generate({model})).toEqual(first);
        const {data} = first;
        expect(data.model).toBe(model);
        expect(isShapeModelDissectionProblem(data)).toBe(true);
        seen.add(JSON.stringify(data));
        if (data.model === 'boundary') {
            expect(data.faceContact.incidences.every(({faceId}) => ['right', 'back', 'top'].includes(faceId))).toBe(true);
            expect(['C', 'F', 'G', 'H']).toContain(data.stickJoint.vertexId);
        } else if (data.model === 'cubes') {
            const visibleFace = data.contact.axis === 'row' ? 'column' : 'row';
            expect(data.contact.cells.every(cell => cell[visibleFace] === data.side - 1)).toBe(true);
        }
    }
    expect(seen.size).toBeGreaterThan(8);
});

it('requires a supported model inventory', () => {
    expect(() => generator.generate({})).toThrow(GeneratorValidationError);
    expect(() => generator.generate({model: 'curved' as 'boundary'})).toThrow(GeneratorValidationError);
});
