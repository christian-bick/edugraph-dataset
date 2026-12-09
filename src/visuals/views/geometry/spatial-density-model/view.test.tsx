import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import {SpatialDensityModelTask} from './view.tsx';

it.each([
    ['imperial-area', 'residents per square mile'], ['metric-area', 'seedlings per square meter'],
    ['imperial-volume', 'pounds of mulch per cubic foot'], ['metric-volume', 'kilograms of material per cubic meter']
] as const)('shows the computed density and resulting quantity for %s', (profile, unit) => {
    for (const [amount, numerator, denominator] of [[48, 4, 1], [16, 4, 3]] as const) {
        const data = {profile, measuredExtent: 12, measuredAmount: amount, density: {numerator, denominator},
            requestedExtent: 24, expectedAmount: 2 * amount};
        const q = renderToStaticMarkup(<SpatialDensityModelTask data={data} answer={false}/>);
        const s = renderToStaticMarkup(<SpatialDensityModelTask data={data} answer/>);
        const rate = (denominator === 1 ? '4' : '4/3') + ' ' + unit;
        expect(q).not.toContain(rate);
        expect(s).toContain(' = ' + rate);
        expect(s).toContain(` = ${data.expectedAmount} `);
    }
});
