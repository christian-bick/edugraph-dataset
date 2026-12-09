import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {ProblemGenerator} from '../../../types/ml-engine.ts';
import type {ExponentialFunctionFormsProblem} from '../../../types/problems.ts';
import {makeSignedRational} from '../../number/signed-rational-helpers.ts';
import {ExponentialFunctionFormsGeneratorSchema, type ExponentialFunctionFormsGeneratorConfig} from './spec.ts';

const generatorId = 'exponential-function-forms';
const scales = [80, 85, 92, 96, 103, 105, 108, 115] as const;
const starts = [90, 150, 260, 500, 720, 1_200] as const;
const quantities = ['membership', 'machine value', 'population'] as const;
const periods = [2, 4, 12] as const;
const pick = <T>(values: readonly T[]): T => values[Math.floor(random() * values.length)]!;

export class ExponentialFunctionFormsGenerator
    implements ProblemGenerator<ExponentialFunctionFormsProblem, ExponentialFunctionFormsGeneratorConfig> {
    type = 'arithmetic' as const;
    schema = ExponentialFunctionFormsGeneratorSchema;

    generate(config: ExponentialFunctionFormsGeneratorConfig) {
        validateConfigFields(generatorId, config, ['givenPeriod']);
        const {givenPeriod} = config;
        if (givenPeriod !== 'year' && givenPeriod !== 'within-year') {
            throw new GeneratorValidationError(generatorId, 'Expected a supported interval for the given factor.');
        }
        return {data: {
            quantity: pick(quantities), start: pick(starts), givenFactor: makeSignedRational(pick(scales), 100),
            periodsPerYear: pick(periods), givenPeriod
        }};
    }
}

export default new ExponentialFunctionFormsGenerator();
