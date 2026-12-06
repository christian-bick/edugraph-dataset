import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import type {ViewRenderPayload} from '../../../types/ml-engine.ts';
import type {AlgebraCovariationOutput, SignedAffineQuantityProblem} from '../../../types/problems.ts';
import {AffineParameterDeterminationFromPairsCore} from './affine-parameter-determination-from-pairs/view.tsx';
import {AffineParameterDeterminationCore} from './affine-parameter-determination/view.tsx';
import {covariationFixture} from './algebra-covariation-fixtures.ts';

const initial = {x: 0, y: -3}, first = {x: 2, y: -6}, second = {x: 4, y: -9};
const signed: SignedAffineQuantityProblem = {
    kind: 'signed-affine-quantity',
    source: 'signed-parameters',
    input: {name: 'Elapsed time', unit: 'hours'},
    output: {name: 'Air temperature', unit: '°C'},
    relation: {slope: -1.5, intercept: -3, points: [initial, first, second], direction: 'decreasing'},
    parameterWitness: {initial, first, second, inputDifference: 2, outputDifference: -3}
};

function render(representation: 'pairs' | 'table' | 'graph' | 'description', data: AlgebraCovariationOutput, isSolutionView: boolean): string {
    const viewId = representation === 'pairs' ? 'affine-parameter-determination-from-pairs' : 'affine-parameter-determination';
    const payload: ViewRenderPayload<typeof viewId> = {
        viewId, seed: 1, targetLabels: [], problem: {type: 'arithmetic', data, labels: []}, isSolutionView
    };
    return renderToStaticMarkup(representation === 'pairs' ? <AffineParameterDeterminationFromPairsCore payload={payload} />
        : <AffineParameterDeterminationCore payload={payload} config={{representation}} />);
}

it.each([
    ['table', 'Input x (hours)</th>', '>-9</td>'],
    ['graph', '<polyline', '(4, -9)</text>'],
    ['description', 'elapsed time was 2 hours', 'air temperature was -9 °C'],
    ['pairs', '<strong>(2, -6)</strong>', '<strong>(4, -9)</strong>']
] as const)('shows the %s observations and recovers a signed rate and initial value only in the solution', (representation, source, observation) => {
    const question = render(representation, signed, false);
    const solution = render(representation, signed, true);
    for (const markup of [question, solution]) {
        expect(markup).toContain(source);
        expect(markup).toContain(observation);
        expect(markup).not.toContain('(0, -3)');
    }
    expect(question).not.toContain('Worked answer');
    expect(solution).toContain('m = Δy ÷ Δx = ((-9) − (-6)) ÷ (4 − 2) = -1.5.');
    expect(solution).toContain('b = y − mx = -6 − (-1.5) × 2 = -3.');
    expect(solution).toContain('the initial value is -3 °C.');
});

it('projects the same signed evidence for the model source', () => {
    const solution = render('table', {...signed, source: 'signed-model'}, true);
    expect(solution).toContain('For each unit increase in x, y changes by -1.5 °C.');
});

it('uses the exact legacy observations and coefficients and keeps a count graph discrete', () => {
    const rental = covariationFixture('rental-charge', 2);
    const solution = render('pairs', rental, true);
    expect(solution).toContain('<strong>(2, 6)</strong>');
    expect(solution).toContain('<strong>(4, 9)</strong>');
    expect(solution).not.toContain('(0, 3)');
    expect(solution).toContain('m = Δy ÷ Δx = (9 − 6) ÷ (4 − 2) = 1.5.');
    expect(solution).toContain('the initial value is 3 dollars.');

    const countGraph = render('graph', covariationFixture('item-purchase', 0), false);
    expect(countGraph).toContain('Input x (items)');
    expect(countGraph.match(/<circle\b/g)).toHaveLength(2);
    expect(countGraph).not.toContain('<polyline');
});

it('rejects inconsistent observations before producing either worksheet mode', () => {
    const invalid = {...signed, parameterWitness: {...signed.parameterWitness, inputDifference: 0}};
    expect(() => render('table', invalid, false)).toThrow('Expected a consistent affine model');
    expect(() => render('pairs', invalid, true)).toThrow('Expected a consistent affine model');
});
