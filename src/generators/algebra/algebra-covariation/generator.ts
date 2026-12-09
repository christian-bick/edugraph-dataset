import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {AlgebraCovariationProblem} from '../../../types/problems.ts';
import {drawCovariationBackbone} from '../algebra-covariation-draw.ts';
import {buildCovariationDependencyProof, buildCovariationOriginProof} from '../algebra-covariation-helpers.ts';
import {AlgebraCovariationGeneratorSchema, type AlgebraCovariationGeneratorConfig} from './spec.ts';

const generatorId = 'algebra-covariation';

export class AlgebraCovariationGenerator implements ProblemGenerator<AlgebraCovariationProblem, AlgebraCovariationGeneratorConfig> {
    type: AbstractProblem['type'] = 'arithmetic';
    schema = AlgebraCovariationGeneratorSchema;

    generate(config: AlgebraCovariationGeneratorConfig): ProblemStub<AlgebraCovariationProblem> {
        validateConfigFields(generatorId, config, ['relations']);
        const {relations} = config;
        if (!relations || ![
            'quantitative-origin', 'designated-dependency', 'numerical-correspondence', 'full-domain-correspondence'
        ].includes(relations)) {
            throw new GeneratorValidationError(generatorId, 'Choose a supported affine relationship profile.');
        }
        const backbone = drawCovariationBackbone(relations === 'full-domain-correspondence' ? 'full-domain' : 'legacy');
        const selectedRelations: AlgebraCovariationProblem['selectedRelations'] = relations === 'quantitative-origin'
            ? [buildCovariationDependencyProof(backbone), buildCovariationOriginProof(backbone)]
            : relations === 'designated-dependency' ? [buildCovariationDependencyProof(backbone)] : [];
        return {data: {...backbone, selectedRelations}};
    }
}
