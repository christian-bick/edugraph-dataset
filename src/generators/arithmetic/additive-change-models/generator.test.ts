import {describe, expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {isAdditiveChangeProblem} from '../../../types/problem-guards/additive-change.ts';
import {AdditiveChangeModelsGenerator} from './generator.ts';
import type {AdditiveChangeModelsGeneratorConfig} from './spec.ts';

const generator = new AdditiveChangeModelsGenerator();

describe('additive change generator', () => {
    it('requires an admitted operation', () => {
        expect(() => generator.generate({})).toThrow('operation');
        expect(() => generator.generate({operation: 'division'} as unknown as AdditiveChangeModelsGeneratorConfig))
            .toThrow('Expected addition or subtraction');
    });

    it.each(['addition', 'subtraction'] as const)('generates a deterministic %s model with persistent identities', operation => {
        const seen = new Set<string>();
        for (let seed = 0; seed < 100; seed++) {
            setSeed(seed);
            const {data} = generator.generate({operation});
            expect(isAdditiveChangeProblem(data)).toBe(true);
            const {initialObjectIds, changedObjectIds, resultObjectIds} = data;

            if (operation === 'addition') {
                expect(changedObjectIds.every(id => !initialObjectIds.includes(id))).toBe(true);
                expect(resultObjectIds).toEqual([...initialObjectIds, ...changedObjectIds]);
            } else {
                expect(changedObjectIds.every(id => initialObjectIds.includes(id))).toBe(true);
                expect(resultObjectIds).toEqual(initialObjectIds.filter(id => !changedObjectIds.includes(id)));
            }
            seen.add(`${initialObjectIds.length}:${changedObjectIds.length}`);
            setSeed(seed);
            expect(generator.generate({operation}).data).toEqual(data);
        }
        expect(seen.size).toBe(16);
    });
});
