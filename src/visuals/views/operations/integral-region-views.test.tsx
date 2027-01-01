import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import {ViewValidationError} from '../../helpers/validation.ts';
import {AreaBetweenCurvesCore} from './area-between-curves/view.tsx';
import {XAxisRevolutionVolumeCore} from './x-axis-revolution-volume/view.tsx';

it('rejects invalid area bounds or area values before rendering', () => {
    const data = {profile: 'area', center: 0, halfWidth: 1, factor: 2, level: 0, intersections: [-1, 0, 1], lobeArea: 0.5} as const;
    const render = (problemData: typeof data) => renderToStaticMarkup(<AreaBetweenCurvesCore payload={{
        viewId: 'area-between-curves', problem: {type: 'arithmetic', data: problemData, labels: []},
        seed: 1, targetLabels: [], isSolutionView: true
    }} />);
    expect(render(data)).toContain('1 square units');
    expect(() => render({...data, intersections: [-1, 0]} as never)).toThrow(ViewValidationError);
    expect(() => render({...data, lobeArea: NaN} as never)).toThrow(ViewValidationError);
    expect(() => render(undefined as never)).toThrow(ViewValidationError);
});

it('rejects invalid revolution radii or volume values before rendering', () => {
    const data = {profile: 'volume', end: 2, outerStart: 2, inner: 1, piCoefficientNumerator: 50} as const;
    const render = (problemData: typeof data) => renderToStaticMarkup(<XAxisRevolutionVolumeCore payload={{
        viewId: 'x-axis-revolution-volume', problem: {type: 'arithmetic', data: problemData, labels: []},
        seed: 1, targetLabels: [], isSolutionView: true
    }} />);
    expect(render(data)).toContain('(50/3)π cubic units');
    expect(() => render({...data, inner: -1} as never)).toThrow(ViewValidationError);
    expect(() => render({...data, piCoefficientNumerator: Infinity} as never)).toThrow(ViewValidationError);
    expect(() => render(undefined as never)).toThrow(ViewValidationError);
});
