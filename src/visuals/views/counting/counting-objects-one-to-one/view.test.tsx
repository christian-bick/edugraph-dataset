import {Scope} from 'edugraph-ts';
import {renderToStaticMarkup} from 'react-dom/server';
import {afterAll, describe, expect, it, vi} from 'vitest';
import {CountingObjectsOneToOne} from './view.tsx';

vi.hoisted(() => { vi.stubGlobal('window', {}); });
afterAll(() => vi.unstubAllGlobals());

function render(numObjects: number, arrangement: Scope, isSolutionView: boolean) {
    const viewId = 'counting-objects-one-to-one';
    const countingNumbers = Array.from({length: numObjects}, (_, index) => index + 1);
    return renderToStaticMarkup(<CountingObjectsOneToOne payload={{
        viewId, seed: 723334089, isSolutionView, targetLabels: [arrangement],
        problem: {type: 'counting', labels: [arrangement],
            data: {kind: 'counting-enumeration', numObjects, simpleAnswer: numObjects, countingNumbers}},
        preparedView: {version: 1, viewId, planHash: 'plan', variantHash: 'variant',
            config: {arrangement}, labels: [arrangement], randomState: 1}
    }} />);
}

describe('one-to-one counting layout', () => {
    it.each([1, 2])('aligns the circular guide with all %i objects and keeps the response hidden until solution', count => {
        for (const solution of [false, true]) {
            const html = render(count, Scope.CircularArrangement, solution);
            expect(html.match(/aria-hidden="true"[^>]*border-dashed/g)).toHaveLength(1);
            expect(html.match(/alt="counting object"/g)).toHaveLength(count);
            const [, left, top, width, height] = html.match(/left-\[(\d+)px\] top-\[(\d+)px\] w-\[(\d+)px\] h-\[(\d+)px\]/)!.map(Number);
            expect(width).toBe(height);
            const positions = [...html.matchAll(/left:([\d.]+)px;top:([\d.]+)px/g)];
            expect(positions).toHaveLength(count);
            for (const [, x, y] of positions) {
                expect(Math.hypot(Number(x) + 16 - left - width / 2, Number(y) + 16 - top - height / 2))
                    .toBeCloseTo(width / 2 - 1);
            }
            expect(html.match(/>\d+<\/div>/g) ?? []).toHaveLength(solution ? count + 1 : 0);
        }
    });

    it('leaves larger circles and non-circular arrangements unchanged', () => {
        for (const solution of [false, true]) {
            expect(render(3, Scope.CircularArrangement, solution)).not.toContain('border-dashed');
            for (const arrangement of [Scope.LinearArrangement, Scope.ScatteredArrangement]) {
                expect(render(1, arrangement, solution)).not.toContain('border-dashed');
            }
        }
    });
});
