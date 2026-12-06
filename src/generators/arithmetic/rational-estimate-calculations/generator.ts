import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {RationalEstimateCalculationProblem} from '../../../types/problems.ts';
import {buildEstimate, drawCalculationFrame, estimateFrames} from '../rational-calculation-domain.ts';
import {RationalEstimateCalculationsGeneratorSchema, type RationalEstimateCalculationsGeneratorConfig} from './spec.ts';

export class RationalEstimateCalculationsGenerator implements ProblemGenerator<RationalEstimateCalculationProblem, RationalEstimateCalculationsGeneratorConfig> {
    type: AbstractProblem['type'] = 'arithmetic';
    schema = RationalEstimateCalculationsGeneratorSchema;

    generate(): ProblemStub<RationalEstimateCalculationProblem> {
        return {data: buildEstimate(drawCalculationFrame(estimateFrames), random() < 0.5)};
    }
}
