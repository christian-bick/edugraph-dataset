import {GeneratorValidationError} from '../../../lib/errors.ts';
import type {ProblemGenerator} from '../../../types/ml-engine.ts';
import type {PlanePointFunctionProblem} from '../../../types/problems.ts';
import {pick} from '../../ratio/helpers.ts';
import {PlaneTransformationRelationsGenerator} from '../plane-transformation-relations/generator.ts';
import {PlanePointFunctionRelationsGeneratorSchema, type PlanePointFunctionRelationsGeneratorConfig} from './spec.ts';

export class PlanePointFunctionRelationsGenerator implements ProblemGenerator<PlanePointFunctionProblem, PlanePointFunctionRelationsGeneratorConfig> {
    type = 'shape' as const;
    schema = PlanePointFunctionRelationsGeneratorSchema;
    private readonly transformations = new PlaneTransformationRelationsGenerator();

    generate() {
        const motion = pick(['translation', 'rotation', 'reflection', 'dilation'] as const);
        const sample = this.transformations.generate({relation: 'coordinates', motionKinds: [motion]});
        if (!sample?.data) throw new GeneratorValidationError('plane-point-function-relations', 'Expected a plane point map.');
        return {data: {map: sample.data}};
    }
}
