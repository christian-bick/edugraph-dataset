import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import {InverseProportionRoute} from './inverse-proportion-route.tsx';

const render = (model: boolean, isSolutionView: boolean) => renderToStaticMarkup(<InverseProportionRoute model={model} payload={{
    problem: {type: 'arithmetic', data: {kind: 'fixed-product-quantity', originalSpeed: 40,
        originalTime: {numerator: 3, denominator: 1}, newSpeed: 48, newTime: {numerator: 5, denominator: 2}, distance: 120}, labels: []},
    viewId: 'inverse-proportion', targetLabels: [], seed: 1, isSolutionView
}} />);

it('withholds the result for both tasks and shares the same exact trip time', () => {
    for (const model of [true, false]) {
        expect(render(model, false)).not.toContain('new-trip-time');
        expect(render(model, true)).toContain('120 km ÷ 48 km/h = 5/2 h');
    }
    expect(render(true, true)).toContain('fixed-product-equation');
    expect(render(false, true)).not.toContain('fixed-product-equation');
});
