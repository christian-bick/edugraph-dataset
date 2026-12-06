import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {AlgebraCovariationOutput, AlgebraCovariationProblem} from '../../../types/problems.ts';
import {drawCovariationBackbone} from '../algebra-covariation-draw.ts';
import {buildCovariationDependencyProof, buildCovariationOriginProof} from '../algebra-covariation-helpers.ts';
import {drawSignedAffineQuantity} from './signed-affine-draw.ts';
import {AlgebraCovariationGeneratorSchema, type AlgebraCovariationGeneratorConfig, type LegacyCovariationRelation} from './spec.ts';

const generatorId = 'algebra-covariation';

export class AlgebraCovariationGenerator implements ProblemGenerator<AlgebraCovariationOutput, AlgebraCovariationGeneratorConfig> {
    type: AbstractProblem['type'] = 'arithmetic';
    schema = AlgebraCovariationGeneratorSchema;

    generate(config: {relations: LegacyCovariationRelation}): ProblemStub<AlgebraCovariationProblem>;
    generate(config: AlgebraCovariationGeneratorConfig): ProblemStub<AlgebraCovariationOutput>;
    generate(config: AlgebraCovariationGeneratorConfig): ProblemStub<AlgebraCovariationOutput> {
        validateConfigFields(generatorId, config, ['relations']);
        const {relations} = config;
        if (relations === 'signed-model' || relations === 'signed-parameters') {
            return {data: drawSignedAffineQuantity(relations)};
        }
        if (!relations || ![
            'quantitative-origin', 'designated-dependency', 'numerical-correspondence'
        ].includes(relations)) {
            throw new GeneratorValidationError(generatorId, 'Choose a supported affine relationship profile.');
        }
        const backbone = drawCovariationBackbone('legacy');
        const selectedRelations: AlgebraCovariationProblem['selectedRelations'] = relations === 'numerical-correspondence' ? []
            : relations === 'designated-dependency' ? [buildCovariationDependencyProof(backbone)]
                : [buildCovariationDependencyProof(backbone), buildCovariationOriginProof(backbone)];
        return {data: {...backbone, selectedRelations}};
    }
}
