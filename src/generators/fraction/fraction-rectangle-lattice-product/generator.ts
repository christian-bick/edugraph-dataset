import {validateConfigFields} from '../../../lib/errors.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {FractionRectangleLatticeProductProblem} from '../../../types/problems.ts';
import {rectangleLatticeProblem} from '../rectangle-area-domain.ts';
import {sampleRectangleCandidate} from '../rectangle-area-profiles.ts';
import {FractionRectangleLatticeProductGeneratorSchema} from './spec.ts';
import type {FractionRectangleLatticeProductGeneratorConfig} from './spec.ts';

export class FractionRectangleLatticeProductGenerator implements ProblemGenerator<
    FractionRectangleLatticeProductProblem, FractionRectangleLatticeProductGeneratorConfig
> {
    type: AbstractProblem['type'] = 'fraction';
    schema = FractionRectangleLatticeProductGeneratorSchema;

    generate(config: FractionRectangleLatticeProductGeneratorConfig): ProblemStub<FractionRectangleLatticeProductProblem> {
        validateConfigFields('fraction-rectangle-lattice-product', config, ['numberProfile']);
        return {data: rectangleLatticeProblem(sampleRectangleCandidate(config.numberProfile,
            'lattice-product', 'fraction-rectangle-lattice-product'))};
    }
}
