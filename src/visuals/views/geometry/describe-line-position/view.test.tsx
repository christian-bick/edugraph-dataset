import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import {DescribeLinePositionCore} from './view.tsx';

it('keeps both parallel line labels inside the grid even near its top edge', () => {
    const markup = renderToStaticMarkup(<DescribeLinePositionCore payload={{
        viewId: 'describe-line-position', targetLabels: [], seed: 1, isSolutionView: false,
        problem: {type: 'shape', labels: [], data: {primitiveKind: 'parallel-lines', position: {
            kind: 'parallel', first: {name: 'p', through: [2, 2], direction: [1, -3]},
            second: {name: 'q', through: [7, 7], direction: [1, -3]}
        }}}
    }} />);
    const labels = [...markup.matchAll(/<text x="([\d.]+)" y="([\d.]+)"[^>]*>([pq])<\/text>/g)];
    expect(labels.map(match => match[3])).toEqual(['p', 'q']);
    for (const [, x, y] of labels) {
        expect(Number(x)).toBeGreaterThanOrEqual(50);
        expect(Number(x)).toBeLessThanOrEqual(380);
        expect(Number(y)).toBeGreaterThanOrEqual(30);
        expect(Number(y)).toBeLessThanOrEqual(240);
    }
});
