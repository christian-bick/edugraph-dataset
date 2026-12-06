import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import type {ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {CircleSingleMeasureProblem} from '../../../types/problems.ts';
import {drawCircleMeasure} from '../circle-measure-draw.ts';
import {CircleMeasureRelationsGeneratorSchema, type CircleMeasureRelationsGeneratorConfig} from './spec.ts';

const generatorId = 'circle-measure-relations';

export class CircleMeasureRelationsGenerator implements ProblemGenerator<CircleSingleMeasureProblem, CircleMeasureRelationsGeneratorConfig> {
    type = 'shape' as const;
    schema = CircleMeasureRelationsGeneratorSchema;

    generate(config: CircleMeasureRelationsGeneratorConfig): ProblemStub<CircleSingleMeasureProblem> {
        validateConfigFields(generatorId, config, ['profile']);
        const {profile} = config;
        if (profile !== 'area' && profile !== 'circumference') {
            throw new GeneratorValidationError(generatorId, 'Choose an exact circle measure.');
        }
        return {data: drawCircleMeasure(profile)};
    }
}
