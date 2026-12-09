import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {ProblemGenerator} from '../../../types/ml-engine.ts';
import type {GeometricIdealizationProblem} from '../../../types/problems.ts';
import {GeometricIdealizationScenesGeneratorSchema, type GeometricIdealizationScenesGeneratorConfig} from './spec.ts';

const integer = (low: number, high: number): number => low + Math.floor(random() * (high - low + 1));

export class GeometricIdealizationScenesGenerator implements ProblemGenerator<GeometricIdealizationProblem, GeometricIdealizationScenesGeneratorConfig> {
    type = 'shape' as const;
    schema = GeometricIdealizationScenesGeneratorSchema;

    generate(config: GeometricIdealizationScenesGeneratorConfig) {
        validateConfigFields('geometric-idealization-scenes', config, ['scene']);
        if (config.scene === 'trunk') {
            const middle = integer(12, 27);
            return {data: {kind: 'trunk' as const, length: integer(5, 14),
                circumferences: [(middle + 2) / 10, middle / 10, (middle - 3) / 10] as const, canopyWidth: integer(5, 11)}};
        }
        if (config.scene === 'plot') {
            const long = integer(28, 52), short = integer(13, 23);
            return {data: {kind: 'plot' as const, longSides: [long + 1, long - 1] as const,
                shortSides: [short + 1, short - 1] as const, fenceHeight: integer(12, 21) / 10}};
        }
        throw new GeneratorValidationError('geometric-idealization-scenes', 'Choose a physical object to model.');
    }
}

export default new GeometricIdealizationScenesGenerator();
