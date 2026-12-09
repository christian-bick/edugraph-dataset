import type {BivariateResidualAssessmentProblem, FunctionPoint} from './functions-and-bivariate-statistics.ts';

/** Both observed runs use the same input positions and the same proposed affine predictor. */
export function residualPlotRuns(data: BivariateResidualAssessmentProblem): readonly [FunctionPoint[], FunctionPoint[]] {
    const observed = data.residuals.map(({point, difference}) => ({x: point.x, y: difference}));
    const comparison = data.curvedComparison.map(({x, y}, i) => ({x, y: y - data.residuals[i]!.predicted}));
    return [observed, comparison];
}
