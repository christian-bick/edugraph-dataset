import {describe, expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {isMatrixIndexedProblem} from '../../../types/problem-guards/matrix.ts';
import {MatrixIndexedDataGenerator} from './generator.ts';

const generator = new MatrixIndexedDataGenerator();
describe('keyed matrix sources and changes', () => {
    it.each(['records', 'network'] as const)('encodes every %s record exactly once and preserves keys through all updates', profile => {
        const contexts = new Set<string>(), changes = new Set<string>(), dimensions = new Set<number>();
        for (let seed = 0; seed < 80; seed++) {
            setSeed(seed);
            const {data} = generator.generate({profile});
            expect(isMatrixIndexedProblem(data)).toBe(true);
            const {source, result, change} = data;
            contexts.add(data.context);
            changes.add(change.kind);
            dimensions.add(source.rows.length);
            for (const [i, row] of source.entries.entries()) for (const [j, value] of row.entries()) {
                expect(data.records.filter(r => r.row === i && r.column === j)).toEqual([{row: i, column: j, value}]);
                if (profile === 'network') {
                    expect(value).toBe(Number(data.edges.some(e => e.from === i && e.to === j)));
                    if (i === j) expect(value).toBe(0);
                }
            }
            result.rows.forEach((name, i) => result.columns.forEach((key, j) => {
                const originalRow = source.rows.indexOf(name), originalColumn = source.columns.indexOf(key);
                const replaced = change.kind === 'replace' && change.row === originalRow && change.column === originalColumn;
                expect(result.entries[i]![j]).toBe(replaced && change.kind === 'replace' ? change.value : source.entries[originalRow]![originalColumn]);
            }));
            if (change.kind === 'select') expect(result.rows.length).toBeLessThan(source.rows.length);
            if (change.kind === 'reorder') expect(result.rows).not.toEqual(source.rows);
        }
        expect(contexts).toEqual(new Set(profile === 'network' ? ['network'] : ['inventory', 'payoff']));
        expect(changes).toEqual(new Set(['replace', 'select', 'reorder']));
        expect(dimensions.size).toBe(2);
    });
    it('rejects an invalid profile, fabricated arrow or missing indexed record', () => {
        expect(() => generator.generate({profile: 'other'} as never)).toThrow('profile');
        const {data} = generator.generate({profile: 'network'});
        expect(isMatrixIndexedProblem({...data, edges: [...data.edges, {from: 0, to: 0}]})).toBe(false);
        expect(isMatrixIndexedProblem({...data, records: data.records.slice(1)})).toBe(false);
    });
});
