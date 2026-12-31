import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {ApproximateMeasurementStoryProblem} from '../../../types/problems.ts';
import {approximateMeasurementCases} from './domain.ts';
import {type ApproximateMeasureStoriesGeneratorConfig, ApproximateMeasureStoriesGeneratorSchema} from './spec.ts';

const generatorId = 'approximate-measure-stories';

export class ApproximateMeasureStoriesGenerator implements ProblemGenerator<ApproximateMeasurementStoryProblem, ApproximateMeasureStoriesGeneratorConfig> {
    type = 'measurement' as const;
    schema = ApproximateMeasureStoriesGeneratorSchema;

    generate(config: ApproximateMeasureStoriesGeneratorConfig): ProblemStub<ApproximateMeasurementStoryProblem> {
        validateConfigFields(generatorId, config, ['operation', 'unit']);
        const {operation, unit} = config;
        if (operation !== 'addition' && operation !== 'subtraction' || unit !== 'metre' && unit !== 'kilogram' && unit !== 'minute') {
            throw new GeneratorValidationError(generatorId, 'Expected a total or difference in metres, kilograms or minutes.');
        }
        const candidates = approximateMeasurementCases[operation];
        return {data: {kind: 'approximate-measurement-story', operation, unit,
            ...structuredClone(candidates[Math.floor(random() * candidates.length)]!)}};
    }
}
