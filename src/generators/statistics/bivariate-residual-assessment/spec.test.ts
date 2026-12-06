import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {getAcceptedGeneratorProblemTypes, getGeneratorProblemType, getViewToProblemTypeMap} from '../../../lib/type-parser.ts';
import {spec} from './spec.ts';

it('declares the mathematical capabilities of its dedicated view', () => {
    expect(spec.generalLabels).toEqual([Area.RegressionModel, Area.AffineExpressionDependence, Area.RegressionResidual]);
    expect(getGeneratorProblemType(spec.generatorId)).toBe('BivariateResidualAssessmentProblem');
    const viewType = getViewToProblemTypeMap()['scatter-plot-fit-assessment']!;
    expect(getAcceptedGeneratorProblemTypes(viewType)).toEqual(['BivariateResidualAssessmentProblem']);
});
