import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import type {QuadraticFeatureRecordsProblem} from '../../../../types/quadratic-feature-records.ts';
import {QuadraticFeatureCorrespondenceCore} from './view.tsx';

const data = {kind: 'quadratic-feature-records', feature: 'zeros', scale: -2, vertex: {x: -1, y: 8},
    zeros: [-3, 1], scaleInput: 0, verificationInput: -3} as const;
function render(problem: QuadraticFeatureRecordsProblem, isSolutionView: boolean): string {
    return renderToStaticMarkup(<QuadraticFeatureCorrespondenceCore payload={{viewId: 'quadratic-feature-correspondence',
        problem: {type: 'arithmetic', data: problem, labels: []}, targetLabels: [], seed: 1, isSolutionView}} />);
}

it('links the two exact factored zeros to the same table rows and graph points', () => {
    const question = render(data, false);
    expect(question).toContain('f(x) = −2(x + 3)(x − 1)');
    expect(question).not.toContain('data-record-mark=');
    expect(question).not.toContain('aria-label="Worked answer"');
    const solution = render(data, true);
    expect(solution.match(/data-record-mark="Zero"/g)).toHaveLength(2);
    expect(solution).toContain('x = −3 or x = 1');
    expect(solution).toContain('graph points lie on the x-axis');
});

it('explains either a maximum or a minimum from the same three representations', () => {
    const maximum = render({...data, feature: 'extremum'}, true);
    expect(maximum).toContain('f(x) = −2(x + 1)² + 8');
    expect(maximum).toContain('data-record-mark="Turning point"');
    expect(maximum).toContain('makes this the maximum');
    const minimum = render({...data, feature: 'extremum', scale: 2, vertex: {x: -1, y: -8}}, true);
    expect(minimum).toContain('f(x) = 2(x + 1)² − 8');
    expect(minimum).toContain('makes this the minimum');
});

it('rejects unsupported features in fabricated payloads', () => {
    expect(() => render({...data, zeros: [-3, 2]}, false)).toThrow('verified common features');
});
