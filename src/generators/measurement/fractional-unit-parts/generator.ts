import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import type {ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {FractionalUnitPartsProblem} from '../../../types/problems.ts';
import {type FractionalUnitPartsGeneratorConfig, FractionalUnitPartsGeneratorSchema} from './spec.ts';

const generatorId = 'fractional-unit-parts';

export class FractionalUnitPartsGenerator implements ProblemGenerator<FractionalUnitPartsProblem, FractionalUnitPartsGeneratorConfig> {
    type = 'measurement' as const;
    schema = FractionalUnitPartsGeneratorSchema;

    generate(config: FractionalUnitPartsGeneratorConfig): ProblemStub<FractionalUnitPartsProblem> {
        validateConfigFields(generatorId, config, ['unit', 'fraction']);
        const {unit, fraction} = config;
        if (unit !== 'metre' && unit !== 'hour' && unit !== 'litre' || !fraction
            || (fraction.numerator !== 1 && fraction.numerator !== 3)
            || (fraction.denominator !== 2 && fraction.denominator !== 4)
            || fraction.numerator >= fraction.denominator) {
            throw new GeneratorValidationError(generatorId, 'Expected one metre, hour or litre split into halves or quarters.');
        }
        return {data: {kind: 'fractional-unit-parts', unit, fraction: {...fraction}}};
    }
}
