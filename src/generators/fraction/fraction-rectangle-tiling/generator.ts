import {validateConfigFields} from '../../../lib/errors.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {FractionRectangleTilingProblem} from '../../../types/problems.ts';
import {rectangleTilingProblem} from '../rectangle-area-domain.ts';
import {sampleRectangleCandidate} from '../rectangle-area-profiles.ts';
import {FractionRectangleTilingGeneratorSchema} from './spec.ts';
import type {FractionRectangleTilingGeneratorConfig} from './spec.ts';

export class FractionRectangleTilingGenerator implements ProblemGenerator<
    FractionRectangleTilingProblem, FractionRectangleTilingGeneratorConfig
> {
    type: AbstractProblem['type'] = 'fraction';
    schema = FractionRectangleTilingGeneratorSchema;

    generate(config: FractionRectangleTilingGeneratorConfig): ProblemStub<FractionRectangleTilingProblem> {
        validateConfigFields('fraction-rectangle-tiling', config, ['numberProfile']);
        return {data: rectangleTilingProblem(sampleRectangleCandidate(config.numberProfile,
            'tiling-proof', 'fraction-rectangle-tiling'))};
    }
}
