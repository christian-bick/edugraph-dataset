import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import {affineScalar} from '../../../types/problem-guards/algebra-affine.ts';
import {invariantDistribution, limitingMatrix, predictMatrixPower} from '../../../types/problem-guards/finite-state-transition.ts';
import {InvariantDistributionInterpretationCore} from './invariant-distribution-interpretation/view.tsx';
import {LimitingMatrixInterpretationCore} from './limiting-matrix-interpretation/view.tsx';
import {MatrixPowerPredictionCore} from './matrix-power-prediction/view.tsx';

const given = {seed: 47, targetLabels: []};
const communicating = {family: 'communicating', resolution: 4, outward: 1, inward: 2} as const;
const absorbing = {family: 'absorbing', toFirst: 1, toLast: 2} as const;

it.each([2, 3, 4])('computes and contextualizes a selected state probability after %i transitions', steps => {
    const data = predictMatrixPower(communicating, [affineScalar(0n, 1n), affineScalar(1n, 1n)], steps, 0);
    const render = (isSolutionView: boolean) => renderToStaticMarkup(<MatrixPowerPredictionCore payload={{...given,
        problem: {type: 'statistics', data, labels: []}, viewId: 'matrix-power-prediction', isSolutionView
    }} />);
    const q = render(false), s = render(true);
    expect(q).toContain('Initial distribution');
    expect(q).not.toContain('repeated-transition-powers');
    expect(s.match(/aria-label="P to the power /g)).toHaveLength(steps - 1);
    expect(s).toContain('matrix-power-dot-product');
    expect(s).toContain('matrix-power-context-meaning');
    expect(s).toContain('data-focus="true"');
});

it.each([communicating, absorbing])('interprets a supplied $family limit conditional on the start', model => {
    const data = limitingMatrix(model, [1, 0]);
    const render = (isSolutionView: boolean) => renderToStaticMarkup(<LimitingMatrixInterpretationCore payload={{...given,
        problem: {type: 'statistics', data, labels: []}, viewId: 'limiting-matrix-interpretation', isSolutionView
    }} />);
    const q = render(false), s = render(true);
    expect(q).toContain('Entrywise limit');
    expect(q).toContain('data-focus="true"');
    expect(q).not.toContain('limiting-conditional-meaning');
    expect(s).toContain('If a parcel starts at');
    expect(s).toContain(model.family === 'absorbing' ? 'the initial state matters' : 'limiting rows are identical');
});

it.each([communicating, {family: 'swap'} as const])('explains invariance and $family movement', model => {
    const data = invariantDistribution(model);
    const render = (isSolutionView: boolean) => renderToStaticMarkup(<InvariantDistributionInterpretationCore payload={{...given,
        problem: {type: 'statistics', data, labels: []}, viewId: 'invariant-distribution-interpretation', isSolutionView
    }} />);
    const q = render(false), s = render(true);
    expect(q).toContain('uP = u');
    expect(q).not.toContain('invariant-share-meaning');
    expect(s).toContain('invariant-share-meaning');
    expect(s).toContain(model.family === 'swap' ? 'half-and-half distribution stays fixed' : 'individuals can move');
    expect(s.includes('Even powers are the identity')).toBe(model.family === 'swap');
});
