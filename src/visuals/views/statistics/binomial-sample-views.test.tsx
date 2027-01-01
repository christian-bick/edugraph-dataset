import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import type {BinomialSampleProblem} from '../../../types/binomial-samples.ts';
import type {ViewRenderPayload} from '../../../types/ml-engine.ts';
import {BinomialIntervalPrecisionCore} from './binomial-interval-precision/view.tsx';
import {JustifyBinomialEstimateCore} from './justify-binomial-estimate/view.tsx';

it('shows exact sample counts then estimates an unknown chance and explains repeat variation', () => {
    const data: BinomialSampleProblem = {kind: 'binomial-samples', context: 'inspection', relation: 'estimate',
        sample: {trials: 40, hits: 18}};
    const render = (isSolutionView: boolean) => renderToStaticMarkup(<JustifyBinomialEstimateCore
        payload={{problem: {data}, seed: 1, isSolutionView} as ViewRenderPayload<'justify-binomial-estimate'>} />);
    const q = render(false);
    expect(q).toContain('18 of 40 items passed');
    expect(q).not.toContain('binomial-estimate-result');
    expect(q).not.toContain('45%');
    const s = render(true);
    expect(s).toContain('18/40 (45%)');
    expect(s).toContain('the observed share tends to p');
    expect(s).toContain('even when p stays fixed');
});

it.each([[0, 'Sample B'], [1, 'Sample A']] as const)(
    'compares the stated endpoints and points to the correct larger sample with seed %s', (seed, morePrecise) => {
        const data: BinomialSampleProblem = {kind: 'binomial-samples', context: 'germination', relation: 'precision',
            confidence: 95, samples: [{trials: 40, hits: 20, interval: [345, 655]}, {trials: 80, hits: 40, interval: [390, 610]}]};
        const render = (isSolutionView: boolean) => renderToStaticMarkup(<BinomialIntervalPrecisionCore
            payload={{problem: {data}, seed, isSolutionView} as ViewRenderPayload<'binomial-interval-precision'>} />);
        const q = render(false);
        expect(q.match(/data-role="binomial-interval-segment"/g)).toHaveLength(2);
        expect(q).toContain('34.5% to 65.5%');
        expect(q).toContain('39% to 61%');
        expect(q).not.toContain('binomial-margin-answer');
        const s = render(true);
        expect(s.match(/data-role="binomial-margin-answer"/g)).toHaveLength(2);
        expect(s).toContain('15.5 percentage points below');
        expect(s).toContain('11 percentage points above');
        expect(s).toContain(morePrecise + ' gives the more precise estimate');
        expect(s).toContain('contain the fixed p about 95%');
    });
