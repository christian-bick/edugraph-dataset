import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import type {ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {ConstrainedTriangleClassificationProblem, TriangleDeterminationCriterion} from '../../../types/problems.ts';
import {TriangleDeterminationGeometryGeneratorSchema, type TriangleDeterminationGeometryGeneratorConfig} from './spec.ts';
import {triangleClassification} from './triangle-classification.ts';

const generatorId = 'triangle-determination-geometry';
const criteria: readonly TriangleDeterminationCriterion[] = ['sss', 'aaa', 'sas', 'asa', 'aas', 'ssa'];

export class TriangleDeterminationGeometryGenerator implements
    ProblemGenerator<ConstrainedTriangleClassificationProblem, TriangleDeterminationGeometryGeneratorConfig> {
    type = 'shape' as const;
    schema = TriangleDeterminationGeometryGeneratorSchema;

    generate(config: TriangleDeterminationGeometryGeneratorConfig): ProblemStub<ConstrainedTriangleClassificationProblem> {
        validateConfigFields(generatorId, config, ['criterion']);
        const {criterion} = config;
        if (criterion === undefined || !criteria.includes(criterion)) {
            throw new GeneratorValidationError(generatorId, 'Choose one of the six supported triangle measurement configurations.');
        }
        return {data: triangleClassification(criterion)};
    }
}

export default new TriangleDeterminationGeometryGenerator();
