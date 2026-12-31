import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import type {ViewRenderPayload} from '../../../types/ml-engine.ts';
import type {ContextualMeasurementSourceProblem} from '../../../types/problems.ts';
import {MeasureMethodFitnessCore} from './measure-method-fitness/view.tsx';
import {MeasureOutcomeJudgmentCore} from './measure-outcome-judgment/view.tsx';
import {MeasureSourceExtractionCore} from './measure-source-extraction/view.tsx';

const panels: ContextualMeasurementSourceProblem = {
    kind: 'contextual-measurement-source', measure: 'length', unit: 'm',
    objects: [{lengthHundredths: 160, widthHundredths: 50}, {lengthHundredths: 120, widthHundredths: 45}],
    method: {maximumHundredths: 150, incrementHundredths: 10, requiredMaximumHundredths: 160,
        requiredIncrementHundredths: 5, rangeFits: false, resolutionFits: false, setup: 'offset-end-reading'},
    outcome: {totalHundredths: 280, limitHundredths: 280, withinLimit: true, proposedWithinLimit: false}
};

const cases: ContextualMeasurementSourceProblem = {
    kind: 'contextual-measurement-source', measure: 'mass', unit: 'kg',
    objects: [{loadedHundredths: 625, emptyHundredths: 125}, {loadedHundredths: 500, emptyHundredths: 100}],
    method: {maximumHundredths: 650, incrementHundredths: 10, requiredMaximumHundredths: 625,
        requiredIncrementHundredths: 10, rangeFits: true, resolutionFits: true, setup: 'fully-supported'},
    outcome: {totalHundredths: 1125, limitHundredths: 1100, withinLimit: false, proposedWithinLimit: true}
};

type SourceView = 'measure-source-extraction' | 'measure-method-fitness' | 'measure-outcome-judgment';
const payload = <View extends SourceView>(viewId: View, data: ContextualMeasurementSourceProblem, isSolutionView: boolean):
    ViewRenderPayload<View> => ({viewId, targetLabels: [], seed: 1, isSolutionView, problem: {type: 'measurement', data, labels: []}});

it.each([
    [panels, ['1.60 m', '1.20 m'], ['0.50 m', '0.45 m'], 'Widths measure across'],
    [cases, ['6.25 kg', '5.00 kg'], ['1.25 kg', '1.00 kg'], 'Empty masses describe the cases alone']
] as const)('extracts the relevant measurements while preserving the entire $measure table', (data, expected, distractors, reason) => {
    const question = renderToStaticMarkup(<MeasureSourceExtractionCore payload={payload('measure-source-extraction', data, false)} />);
    const solution = renderToStaticMarkup(<MeasureSourceExtractionCore payload={payload('measure-source-extraction', data, true)} />);
    for (const value of [...expected, ...distractors]) expect(question).toContain(value);
    expect(question).not.toContain('data-relevant');
    expect(solution.match(/data-relevant="true"/g)).toHaveLength(2);
    expect(solution.toLowerCase()).toContain(reason.toLowerCase());
});

it('checks a proposed tape against all three fitness conditions', () => {
    const question = renderToStaticMarkup(<MeasureMethodFitnessCore payload={payload('measure-method-fitness', panels, false)} />);
    const solution = renderToStaticMarkup(<MeasureMethodFitnessCore payload={payload('measure-method-fitness', panels, true)} />);
    for (const value of ['1.50 m', '1.60 m', '0.10 m', '0.05 m', 'Start the tape at a mark above zero.']) {
        expect(question).toContain(value);
    }
    expect(question).not.toContain('method-solution');
    expect(solution).toContain('method is unsuitable');
    expect(solution).toContain('falls short of');
    expect(solution).toContain('coarser than');
    expect(solution).toContain('includes the starting offset');
});

it('checks the scale method including how the object is supported', () => {
    const suitable = renderToStaticMarkup(<MeasureMethodFitnessCore payload={payload('measure-method-fitness', cases, true)} />);
    expect(suitable).toContain('method is suitable');
    expect(suitable).toContain('bears the full load');
    const partlySupported = {...cases, method: {...cases.method, setup: 'partly-supported'}} as const;
    const unsuitable = renderToStaticMarkup(<MeasureMethodFitnessCore payload={payload('measure-method-fitness', partlySupported, true)} />);
    expect(unsuitable).toContain('method is unsuitable');
    expect(unsuitable).toContain('table supports some of the load');
});

it('treats a computed length equal to an inclusive clearance as a fit', () => {
    const question = renderToStaticMarkup(<MeasureOutcomeJudgmentCore payload={payload('measure-outcome-judgment', panels, false)} />);
    const solution = renderToStaticMarkup(<MeasureOutcomeJudgmentCore payload={payload('measure-outcome-judgment', panels, true)} />);
    expect(question).toContain('1.60 m + 1.20 m = 2.80 m');
    expect(question).toContain('At most 2.80 m');
    expect(question).toContain('The panels are too long to fit end to end.');
    expect(question).not.toContain('outcome-solution');
    expect(solution).toContain('2.80 m = 2.80 m');
    expect(solution).toContain('The panels fit end to end within the available length.');
    expect(solution).toContain('includes a result equal to the limit');
});

it('rejects a claim that two cases fit when their loaded mass exceeds the capacity', () => {
    const solution = renderToStaticMarkup(<MeasureOutcomeJudgmentCore payload={payload('measure-outcome-judgment', cases, true)} />);
    expect(solution).toContain('11.25 kg &gt; 11.00 kg');
    expect(solution).toContain('The reported conclusion is incorrect.');
    expect(solution).toContain('Both loaded cases together exceed the platform capacity.');
});
