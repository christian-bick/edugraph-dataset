import {validateConfigFields} from '../../../lib/errors.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {FractionRectangleAreaProblem} from '../../../types/problems.ts';
import {rectangleAreaProblem} from '../rectangle-area-domain.ts';
import {sampleRectangleCandidate} from '../rectangle-area-profiles.ts';
import {FractionRectangleAreaGeneratorSchema} from './spec.ts';
import type {FractionRectangleAreaGeneratorConfig} from './spec.ts';

export class FractionRectangleAreaGenerator implements ProblemGenerator<
    FractionRectangleAreaProblem, FractionRectangleAreaGeneratorConfig
> {
    type: AbstractProblem['type'] = 'fraction';
    schema = FractionRectangleAreaGeneratorSchema;

    generate(config: FractionRectangleAreaGeneratorConfig): ProblemStub<FractionRectangleAreaProblem> {
        validateConfigFields('fraction-rectangle-area', config, ['numberProfile']);
        return {data: rectangleAreaProblem(sampleRectangleCandidate(config.numberProfile,
            'area-product', 'fraction-rectangle-area'))};
    }
}
