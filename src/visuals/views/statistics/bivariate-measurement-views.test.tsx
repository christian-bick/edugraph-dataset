import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import {BivariateMeasurementsGenerator} from '../../../generators/statistics/bivariate-measurements/generator.ts';
import {BivariateQualitativeAssociationGenerator} from '../../../generators/statistics/bivariate-qualitative-association/generator.ts';
import {BivariateResidualAssessmentGenerator} from '../../../generators/statistics/bivariate-residual-assessment/generator.ts';
import {setSeed} from '../../../lib/random.ts';
import type {ViewRenderPayload} from '../../../types/ml-engine.ts';
import type {ViewTypeMap} from '../../../types/problems.ts';
import {BivariateModelPredictionCore} from './bivariate-model-prediction/view.tsx';
import {BivariateParameterInterpretationCore} from './bivariate-parameter-interpretation/view.tsx';
import {LinearModelApplicabilityCore} from './linear-model-applicability/view.tsx';
import {ScatterPlotAssociationInterpretationCore} from './scatter-plot-association-interpretation/view.tsx';
import {ScatterPlotConstructionCore} from './scatter-plot-construction/view.tsx';
import {ScatterPlotFitAssessmentCore} from './scatter-plot-fit-assessment/view.tsx';
import {ScatterPlotLineFitCore} from './scatter-plot-line-fit/view.tsx';

function payload<Id extends keyof ViewTypeMap>(
    viewId: Id, data: ViewTypeMap[Id], isSolutionView: boolean
): ViewRenderPayload<Id> {
    return {viewId, problem: {type: 'statistics', data, labels: []}, targetLabels: [], seed: 1, isSolutionView};
}

it('renders both modes of every numerical leaf for every profile its producer returns', () => {
    const generator = new BivariateMeasurementsGenerator();
    for (const profile of ['paired', 'linear-model', 'prediction', 'parameters'] as const) {
        setSeed(12);
        const {data} = generator.generate({profile});
        for (const solved of [false, true]) {
            const views = [
                <ScatterPlotConstructionCore payload={payload('scatter-plot-construction', data, solved)} />,
                <LinearModelApplicabilityCore payload={payload('linear-model-applicability', data, solved)} />,
                <ScatterPlotLineFitCore payload={payload('scatter-plot-line-fit', data, solved)} />,
                <BivariateModelPredictionCore payload={payload('bivariate-model-prediction', data, solved)} />,
                <BivariateParameterInterpretationCore payload={payload('bivariate-parameter-interpretation', data, solved)} />
            ];
            for (const view of views) expect(renderToStaticMarkup(view)).toContain('<main');
        }
    }
});

it('renders the two specialized payloads in their own question and solution views', () => {
    setSeed(12);
    const {data: qualitative} = new BivariateQualitativeAssociationGenerator().generate();
    const {data: residual} = new BivariateResidualAssessmentGenerator().generate();
    for (const solved of [false, true]) {
        const association = renderToStaticMarkup(<ScatterPlotAssociationInterpretationCore
            payload={payload('scatter-plot-association-interpretation', qualitative, solved)} />);
        expect(association).toContain('patterns');
        const fit = renderToStaticMarkup(<ScatterPlotFitAssessmentCore
            payload={payload('scatter-plot-fit-assessment', residual, solved)} />);
        expect(fit).toContain('vertical gaps');
        expect(fit.includes('The largest gap shown')).toBe(solved);
    }
});
