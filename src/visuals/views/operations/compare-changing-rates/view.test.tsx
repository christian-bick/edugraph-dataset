import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import {pairedIntervalRateEvidence, type PairedIntervalRatesProblem} from '../../../../types/paired-interval-rates.ts';
import {CompareChangingRatesCore} from './view.tsx';

const basis = {kind: 'paired-interval-rates'} as const;
const inversePremise = {...basis, inputs: [1, 2, 3], linear: {family: 'affine', slope: -3, intercept: 30},
    nonlinear: {family: 'inverse', factor: 12}} as const;
const quadraticPremise = {...basis, inputs: [1, 3, 5], linear: {family: 'affine', slope: 3, intercept: 3},
    nonlinear: {family: 'quadratic', factor: 2}} as const;
const inverse = {...inversePremise, evidence: pairedIntervalRateEvidence(inversePremise)};
const quadratic = {...quadraticPremise, evidence: pairedIntervalRateEvidence(quadraticPremise)};

function render(data: PairedIntervalRatesProblem, digital: boolean, isSolutionView: boolean): string {
    return renderToStaticMarkup(<CompareChangingRatesCore config={{digital}} payload={{viewId: 'compare-changing-rates',
        problem: {type: 'arithmetic', data, labels: []}, targetLabels: [], seed: 1, isSolutionView}} />);
}

it('provides both curves and three exact rows in each print variant while withholding the changes', () => {
    for (const data of [quadratic, inverse]) {
        const question = render(data, false, false);
        expect(question).toContain('data-role="paired-rate-plot"');
        expect(question).toContain('data-series="B"');
        expect(question).toContain('y = ' + (data.nonlinear.family === 'inverse' ? '12/x' : '2x²'));
        expect(question).toContain(data.nonlinear.family === 'inverse' ? 'y = -3x + 30' : 'y = 3x + 3');
        expect(question.match(/data-input=/g)).toHaveLength(3);
        expect(question).not.toContain('data-role="comparison-workspace"');
        expect(question).not.toContain('data-role="interval-rate-proof"');
    }
});

it('shows actual plot fields and the expected digital table step in the solution', () => {
    const question = render(quadratic, true, false);
    expect(question).toContain('Model A rule');
    expect(question).toContain('Model B rule');
    expect(question).toContain('Table step');
    expect(question).toContain('y = 2x²');
    expect(question).toContain('data-role="paired-rate-plot"');
    expect(question.match(/data-input=/g)).toHaveLength(3);
    expect(question).not.toContain('data-role="interval-rate-proof"');
    expect(question).not.toMatch(/<(form|button|input|select)\b/);
    const solution = render(quadratic, true, true);
    expect(solution).toContain('use table step 2 starting at 1');
    expect(solution).toContain('16 meters ÷ 2 = 8 m/s');
    expect(solution).toContain('32 meters ÷ 2 = 16 m/s');
    expect(solution).toContain('average speed rises');
    expect(solution).toContain('data-role="comparison-workspace"');
});

it('explains diminishing inverse drops using both exact signed changes', () => {
    const solution = render(inverse, true, true);
    expect(solution).toContain('y = 12/x');
    expect(solution).toContain('−6 minutes ÷ 1 = −6');
    expect(solution).toContain('−2 minutes ÷ 1 = −2');
    expect(solution).toContain('decreases by a smaller amount');
    expect(() => render({...inverse, inputs: [1, 2, 4]}, false, true)).toThrow('exact nonlinear comparison');
});
