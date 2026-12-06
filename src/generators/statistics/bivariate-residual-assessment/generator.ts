import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {BivariateResidualAssessmentProblem} from '../../../types/problems.ts';
import {drawBivariateMeasurement} from '../bivariate-measurement-draw.ts';
import {BivariateResidualAssessmentGeneratorSchema, type BivariateResidualAssessmentGeneratorConfig} from './spec.ts';

export class BivariateResidualAssessmentGenerator implements ProblemGenerator<BivariateResidualAssessmentProblem, BivariateResidualAssessmentGeneratorConfig> {
    type: AbstractProblem['type'] = 'statistics';
    schema = BivariateResidualAssessmentGeneratorSchema;

    generate(): ProblemStub<BivariateResidualAssessmentProblem> {
        return {data: drawBivariateMeasurement('residuals')};
    }
}
