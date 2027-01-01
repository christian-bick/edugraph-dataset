import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import {cartesianFrameCoordinates, type CoordinateFrameProblem} from '../../../types/vector-coordinate-models.ts';
import {type DimensionedGeometricScenesGeneratorConfig, DimensionedGeometricScenesGeneratorSchema} from './spec.ts';

const integer = (low: number, high: number) => low + Math.floor(random() * (high - low + 1));
export class DimensionedGeometricScenesGenerator implements ProblemGenerator<CoordinateFrameProblem, DimensionedGeometricScenesGeneratorConfig> {
    type = 'shape' as const;
    schema = DimensionedGeometricScenesGeneratorSchema;

    generate(config: DimensionedGeometricScenesGeneratorConfig): ProblemStub<CoordinateFrameProblem> {
        validateConfigFields('dimensioned-geometric-scenes', config, ['dimension']);
        const {dimension} = config;
        if (dimension !== 2 && dimension !== 3) throw new GeneratorValidationError('dimensioned-geometric-scenes', 'Choose a planar or spatial frame.');
        const dimensions = {dimension, width: integer(5, 12), depth: dimension === 3 ? integer(3, 5) : 0, height: integer(4, 8)} as const;
        return {data: {...dimensions, coordinates: cartesianFrameCoordinates(dimensions)}};
    }
}
