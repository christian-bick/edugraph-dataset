export {transformPoint} from '../plane-motion-math.ts';
import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {PlaneTransformationProblem} from '../../../types/problems.ts';
import {drawPlaneTransformation} from '../plane-transformation-draw.ts';
import {
    PlaneTransformationRelationsGeneratorSchema,
    type PlaneTransformationRelationsGeneratorConfig
} from './spec.ts';

const id = 'plane-transformation-relations';

export class PlaneTransformationRelationsGenerator
implements ProblemGenerator<PlaneTransformationProblem, PlaneTransformationRelationsGeneratorConfig> {
    readonly type: AbstractProblem['type'] = 'shape';
    readonly schema = PlaneTransformationRelationsGeneratorSchema;

    generate(config: PlaneTransformationRelationsGeneratorConfig): ProblemStub<PlaneTransformationProblem> | null {
        validateConfigFields(id, config, ['relation', 'motionKinds']);
        const {relation, motionKinds} = config;
        if (!relation || !motionKinds?.length) throw new GeneratorValidationError(id, 'A relation and motion sequence are required.');
        const data = drawPlaneTransformation(relation, motionKinds);
        return data ? {data} : null;
    }
}
