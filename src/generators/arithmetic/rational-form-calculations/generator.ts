import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {RationalFormCalculationProblem} from '../../../types/problems.ts';
import {buildForm, drawCalculationFrame, formFrames, type FormFrame} from '../rational-calculation-domain.ts';
import {RationalFormCalculationsGeneratorSchema, type RationalFormCalculationsGeneratorConfig} from './spec.ts';

const generatorId = 'rational-form-calculations';

export class RationalFormCalculationsGenerator implements ProblemGenerator<RationalFormCalculationProblem, RationalFormCalculationsGeneratorConfig> {
    type: AbstractProblem['type'] = 'arithmetic';
    schema = RationalFormCalculationsGeneratorSchema;

    generate(config: RationalFormCalculationsGeneratorConfig): ProblemStub<RationalFormCalculationProblem> {
        validateConfigFields(generatorId, config, ['form']);
        const {form} = config;
        if (form !== 'decimal' && form !== 'percentage') {
            throw new GeneratorValidationError(generatorId, 'Choose the equivalence to assess.');
        }
        return {data: buildForm(form, drawCalculationFrame<FormFrame>(formFrames[form]))};
    }
}
