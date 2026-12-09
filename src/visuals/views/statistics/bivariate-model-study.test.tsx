import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import generator from '../../../generators/statistics/bivariate-measurements/generator.ts';
import {setSeed} from '../../../lib/random.ts';
import {CorrelationComputationTask, CorrelationInterpretationTask, ExponentialPredictionTask, FamilyChoiceTask, FitFunctionTask} from './bivariate-model-study.tsx';
import {BivariateModelPredictionCore} from './bivariate-model-prediction/view.tsx';
import {LinearModelApplicabilityCore} from './linear-model-applicability/view.tsx';
import {BivariateParameterInterpretationCore} from './bivariate-parameter-interpretation/view.tsx';
import {ScatterPlotConstructionCore} from './scatter-plot-construction/view.tsx';
import {ScatterPlotLineFitCore} from './scatter-plot-line-fit/view.tsx';

it.each(['paired', 'linear-model', 'prediction', 'parameters', 'compare-families', 'fit-affine', 'fit-exponential', 'predict-exponential', 'correlation'] as const)(
    'supports every bivariate learner action on the %s carrier', profile => {
        const {data} = generator.generate({profile});
        for (const answer of [false, true]) {
            const common = {problem: {type: 'statistics' as const, labels: [], data}, seed: 1, targetLabels: [], isSolutionView: answer};
            for (const html of [
                <LinearModelApplicabilityCore payload={{...common, viewId: 'linear-model-applicability'}}/>,
                <BivariateModelPredictionCore payload={{...common, viewId: 'bivariate-model-prediction'}}/>,
                <BivariateParameterInterpretationCore payload={{...common, viewId: 'bivariate-parameter-interpretation'}}/>,
                <ScatterPlotConstructionCore payload={{...common, viewId: 'scatter-plot-construction'}}/>,
                <ScatterPlotLineFitCore payload={{...common, viewId: 'scatter-plot-line-fit'}}/>,
                <FitFunctionTask data={data} answer={answer} scatter/>,
                <CorrelationInterpretationTask data={data} answer={answer}/>
            ]) expect(renderToStaticMarkup(html)).toContain('<');
            for (const tool of ['calculator', 'spreadsheet', 'software'] as const) {
                const markup = renderToStaticMarkup(<CorrelationComputationTask data={data} answer={answer} tool={tool}/>);
                expect(markup.includes(tool === 'calculator' ? 'LinReg(ax+b)' : tool === 'spreadsheet' ? '=CORREL(' : 'cor(x, y,')).toBe(answer);
            }
        }
        if (profile === 'predict-exponential') expect(renderToStaticMarkup(<ExponentialPredictionTask data={data} answer/>)).toContain('Substitute x');
        if (profile === 'compare-families') expect(renderToStaticMarkup(<FamilyChoiceTask data={data} answer/>)).toContain('Culture 2');
    });

it('explains weak signed correlation and the turning pattern as separate observations', () => {
    const directions = new Set<string>();
    for (let seed = 0; seed < 100 && directions.size < 2; seed++) {
        setSeed(seed);
        const {data} = generator.generate({profile: 'correlation'});
        if (data.study?.selected !== 'curvedComparison' || data.study.linear.r === 0) continue;
        const direction = data.study.linear.r > 0 ? 'positive' : 'negative';
        if (directions.has(direction)) continue;
        const solution = renderToStaticMarkup(<CorrelationInterpretationTask data={data} answer/>);
        expect(solution).toContain(`a weak ${direction} linear association`);
        expect(solution).toContain('The response falls and then rises.');
        directions.add(direction);
    }
    expect(directions).toEqual(new Set(['negative', 'positive']));
});
