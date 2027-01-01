import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import {composeMatrixProcess, reverseMatrixProcess} from '../../../types/problem-guards/staged-matrix-process.ts';
import {MatrixProcessCompositionCore} from './matrix-process-composition/view.tsx';
import {MatrixProcessReversalCore} from './matrix-process-reversal/view.tsx';

it('reveals keyed matrices and exact requirements only in the worked composition', () => {
    const data = composeMatrixProcess('classroom-kits', [[1, 2, 3], [3, 2, 1]], [[2, 2, 2], [3, 3, 3], [4, 4, 4]], [0, 2]);
    const render = (isSolutionView: boolean) => renderToStaticMarkup(<MatrixProcessCompositionCore payload={{
        problem: {type: 'arithmetic', data, labels: []}, viewId: 'matrix-process-composition', isSolutionView, seed: 1, targetLabels: []
    }} />);
    const q = render(false), s = render(true);
    expect(q).toContain('Components per item');
    expect(q).toContain('Materials per component');
    expect(q).not.toContain('<table');
    expect(s.match(/<table/g)).toHaveLength(3);
    expect(s).toContain('1 × 2 + 2 × 3 + 3 × 4');
    expect(s).toContain('BA has unmatched inner dimensions.');
    expect(s).toMatch(/One art kit requires 20 cm of tape/);
    expect(s).toContain('data-focus="true"');
});

it('interprets the inverse-side calculation in both positive-run contexts', () => {
    for (const context of ['printing', 'seed-packing'] as const) {
        const data = reverseMatrixProcess(context, [[2, 1], [1, 2]], [[3], [2]]);
        const render = (isSolutionView: boolean) => renderToStaticMarkup(<MatrixProcessReversalCore payload={{
            problem: {type: 'arithmetic', data, labels: []}, viewId: 'matrix-process-reversal', isSolutionView, seed: 1, targetLabels: []
        }} />);
        const q = render(false), s = render(true);
        expect(q).toContain('reversal-production-record');
        expect(q).not.toContain('reversal-inverse-product');
        expect(s).toContain('left by A');
        expect(s).toContain('reversal-determinant');
        expect(s).toContain('2/3');
        expect(s).toContain('−1/3');
        expect(s).toMatch(/3 executions of Run A and 2 of Run B/);
    }
});
