import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {ScientificMeasurementProblem} from '../../../types/problems.ts';
import {scientificValue} from '../scientific-value.ts';
import {ScientificMeasurementsGeneratorSchema, type ScientificMeasurementsGeneratorConfig} from './spec.ts';

export class ScientificMeasurementsGenerator implements ProblemGenerator<ScientificMeasurementProblem, ScientificMeasurementsGeneratorConfig> {
    type: AbstractProblem['type'] = 'arithmetic';
    schema = ScientificMeasurementsGeneratorSchema;

    generate(config: ScientificMeasurementsGeneratorConfig): ProblemStub<ScientificMeasurementProblem> {
        validateConfigFields('scientific-measurements', config, ['profile']);
        if (config.profile !== 'small' && config.profile !== 'large') {
            throw new GeneratorValidationError('scientific-measurements', 'Choose a supported measurement magnitude.');
        }
        const coefficient = 2 + Math.floor(random() * 7);
        const isSmall = config.profile === 'small';
        const exponent = isSmall ? -3 : 3;
        return {data: {kind: 'scientific-measurement',
            context: isSmall ? 'seafloor spreading' : 'annual glacier movement',
            metres: scientificValue(coefficient, exponent),
            millimetres: scientificValue(coefficient, exponent + 3),
            kilometres: scientificValue(coefficient, exponent - 3)}};
    }
}
