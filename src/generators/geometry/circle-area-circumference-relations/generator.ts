import type {ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {CircleAreaCircumferenceProblem} from '../../../types/problems.ts';
import {drawCircleMeasure} from '../circle-measure-draw.ts';
import {CircleAreaCircumferenceRelationsGeneratorSchema, type CircleAreaCircumferenceRelationsGeneratorConfig} from './spec.ts';

export class CircleAreaCircumferenceRelationsGenerator implements ProblemGenerator<CircleAreaCircumferenceProblem, CircleAreaCircumferenceRelationsGeneratorConfig> {
    type = 'shape' as const;
    schema = CircleAreaCircumferenceRelationsGeneratorSchema;

    generate(): ProblemStub<CircleAreaCircumferenceProblem> {
        return {data: drawCircleMeasure('area-circumference')};
    }
}
