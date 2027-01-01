import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {RatioConstructionProblem} from '../../../types/ratio-construction-constraints.ts';
import {type RatioConstructionConstraintsGeneratorConfig, RatioConstructionConstraintsGeneratorSchema} from './spec.ts';

const triples = [[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [6, 8, 10], [8, 6, 10], [9, 12, 15], [12, 9, 15]] as const;

export class RatioConstructionConstraintsGenerator implements ProblemGenerator<RatioConstructionProblem, RatioConstructionConstraintsGeneratorConfig> {
    type = 'shape' as const;
    schema = RatioConstructionConstraintsGeneratorSchema;

    generate(config: RatioConstructionConstraintsGeneratorConfig): ProblemStub<RatioConstructionProblem> {
        validateConfigFields('ratio-construction-constraints', config, ['ratio']);
        const {ratio} = config;
        if (ratio !== 'sine' && ratio !== 'cosine' && ratio !== 'tangent') {
            throw new GeneratorValidationError('ratio-construction-constraints', 'Choose one side ratio for the reference angle.');
        }
        const [adjacent, opposite, hypotenuse] = triples[Math.floor(random() * triples.length)]!;
        return {data: {kind: 'ratio-construction', ratio, adjacent, opposite, hypotenuse}};
    }
}
