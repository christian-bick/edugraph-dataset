import {renderToStaticMarkup} from 'react-dom/server';
import {describe, expect, it} from 'vitest';
import {MatrixEntrywisePairGenerator} from '../../../generators/algebra/matrix-entrywise-pair/generator.ts';
import {MatrixIndexedDataGenerator} from '../../../generators/algebra/matrix-indexed-data/generator.ts';
import {MatrixScalarMultipleGenerator} from '../../../generators/algebra/matrix-scalar-multiple/generator.ts';
import {setSeed} from '../../../lib/random.ts';
import type {MatrixIndexedProblem} from '../../../types/problems.ts';
import {MatrixDataEncodeCore} from './matrix-data-encode/view.tsx';
import {MatrixDataUpdateCore} from './matrix-data-update/view.tsx';
import {MatrixEntrywiseComputeCore} from './matrix-entrywise-compute/view.tsx';
import {ScaledMatrixComputeCore} from './scaled-matrix-compute/view.tsx';

const props = <T,>(data: T, isSolutionView: boolean) => ({isSolutionView, seed: 1, targetLabels: [], problem: {type: 'arithmetic' as const, data, labels: []}});
function indexed(data: MatrixIndexedProblem, solved: boolean, update: boolean) {
    return update ? renderToStaticMarkup(<MatrixDataUpdateCore payload={{...props(data, solved), viewId: 'matrix-data-update'}}/>)
        : renderToStaticMarkup(<MatrixDataEncodeCore payload={{...props(data, solved), viewId: 'matrix-data-encode'}}/>);
}
describe('indexed data and matrix arithmetic views', () => {
    it('shows ordered scalar work for each matrix or vector entry and preserves the shape', () => {
        for (const profile of ['matrix', 'column-vector'] as const) for (const operation of ['add', 'subtract'] as const) {
            const {data} = new MatrixEntrywisePairGenerator().generate({profile, operation});
            const render = (solved: boolean) => renderToStaticMarkup(<MatrixEntrywiseComputeCore payload={{...props(data, solved), viewId: 'matrix-entrywise-compute'}}/>);
            expect(render(false)).not.toContain('Complete result');
            expect(render(true)).toContain('Corresponding scalar calculations');
            expect(render(true)).toContain('Complete result');
            expect(render(false).includes('same ordered standard basis')).toBe(profile === 'column-vector');
        }
    });
    it('presents the original payoff data and renders the full rescaled matrix only in solution mode', () => {
        const {data} = new MatrixScalarMultipleGenerator().generate({});
        const render = (solved: boolean) => renderToStaticMarkup(<ScaledMatrixComputeCore payload={{...props(data, solved), viewId: 'scaled-matrix-compute'}}/>);
        expect(render(false)).toContain('Original payoffs');
        expect(render(false)).not.toContain('Revised payoffs');
        expect(render(true)).toContain('Entrywise scaling work');
        expect(render(true)).toContain('Revised payoffs');
    });
    it.each(['records', 'network'] as const)('both leaves render every %s change with its contextual keys', profile => {
        const changes = new Set<string>();
        for (let seed = 0; seed < 30; seed++) {
            setSeed(seed);
            const {data} = new MatrixIndexedDataGenerator().generate({profile});
            changes.add(data.change.kind);
            const source = indexed(data, false, false), answer = indexed(data, true, false), edit = indexed(data, false, true), result = indexed(data, true, true);
            expect(source.includes('Directed graph to encode')).toBe(profile === 'network');
            if (profile === 'network') {
                expect(source.match(/marker-end=/g)).toHaveLength(data.edges.length);
                expect(source).toContain('There are no loops');
            }
            expect(source).not.toContain('Encoded matrix');
            expect(answer).toContain('Encoded matrix');
            expect(edit).toContain('Given matrix');
            expect(edit).not.toContain('Updated matrix');
            expect(result).toContain('Updated matrix');
            for (const key of [...data.result.rows, ...data.result.columns]) expect(result).toContain(key);
        }
        expect(changes.size).toBe(3);
    });
    it('rejects inconsistent keyed records before drawing in either mode', () => {
        const {data} = new MatrixIndexedDataGenerator().generate({profile: 'records'});
        const invalid = {...data, records: []};
        expect(() => indexed(invalid, true, false)).toThrow('inconsistent');
        expect(() => indexed(invalid, false, true)).toThrow('inconsistent');
    });
});
