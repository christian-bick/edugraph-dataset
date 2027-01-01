import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {GeneratorValidationError} from '../../../lib/errors.ts';
import {setSeed} from '../../../lib/random.ts';
import {generateWithLabels} from '../../../lib/utils.ts';
import {designDirection, type GeometricDesignRelationProblem} from '../../../types/geometric-design-relations.ts';
import {isGeometricDesignRelationProblem} from '../../../types/problem-guards/geometric-design-relations.ts';
import {GeometricDesignRelationsGenerator} from './generator.ts';

const generator = new GeometricDesignRelationsGenerator();

function satisfies(data: GeometricDesignRelationProblem): boolean {
    switch (data.task) {
        case 'mirror': return data.left.every(([x, y]) => data.right.some(([u, v]) => x === -u && y === v));
        case 'fit': return [...data.opening].sort().join('/') === [...data.part].sort().join('/');
        case 'scale': return data.room.every((value, i) => value * data.centimetersPerMeter === data.plan[i]);
        case 'parallel': case 'perpendicular': {
            const [x, y] = designDirection(data.reference);
            const [u, v] = designDirection(data.proposed);
            return data.task === 'parallel' ? x * v === y * u : x * u + y * v === 0;
        }
    }
}

it.each([[Area.SymmetryRelation, 'mirror'], [Area.CongruenceRelation, 'fit'], [Area.SimilarityRelation, 'scale'],
    [Area.ParallelismRelation, 'parallel'], [Area.PerpendicularityRelation, 'perpendicular']] as const)(
    'generates compliant and noncompliant cases for %s', (area, task) => {
        const sample = generateWithLabels(generator, [Area.GeometricIdealization, area]);
        expect(sample?.data.task).toBe(task);
        expect(sample?.labels).toEqual([area]);
        const outcomes = new Set<boolean>();
        for (let seed = 0; seed < 80; seed++) {
            setSeed(seed);
            const first = generator.generate({relation: task});
            setSeed(seed);
            expect(generator.generate({relation: task})).toEqual(first);
            expect(isGeometricDesignRelationProblem(first.data)).toBe(true);
            outcomes.add(satisfies(first.data));
        }
        expect(outcomes).toEqual(new Set([true, false]));
    });

it('rejects unknown profiles, coincident lines and fabricated physical dimensions', () => {
    expect(() => generator.generate({})).toThrow(GeneratorValidationError);
    expect(() => generator.generate({relation: 'other' as 'mirror'})).toThrow(GeneratorValidationError);
    expect(isGeometricDesignRelationProblem({kind: 'geometric-design-relations', task: 'parallel',
        reference: [[-1, 0], [1, 0]], proposed: [[-2, 0], [2, 0]]})).toBe(false);
    expect(isGeometricDesignRelationProblem({kind: 'geometric-design-relations', task: 'fit',
        opening: [0, 4], part: [4, 3]})).toBe(false);
});
