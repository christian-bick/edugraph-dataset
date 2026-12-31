import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {RepeatedUnitModelProblem} from '../../../types/repeated-unit-model.ts';
import {type UnitIterationModelsGeneratorConfig, UnitIterationModelsGeneratorSchema} from './spec.ts';

const samples = (low: number, high: number) => low + Math.floor(random() * (high - low + 1));

export class UnitIterationModelsGenerator implements ProblemGenerator<RepeatedUnitModelProblem, UnitIterationModelsGeneratorConfig> {
    type = 'measurement' as const;
    schema = UnitIterationModelsGeneratorSchema;

    generate(config: UnitIterationModelsGeneratorConfig): ProblemStub<RepeatedUnitModelProblem> {
        validateConfigFields('unit-iteration-models', config, ['dimension']);
        const {dimension} = config;
        if (dimension !== 'length' && dimension !== 'area' && dimension !== 'volume') {
            throw new GeneratorValidationError('unit-iteration-models', 'Expected a length, area or volume iteration model.');
        }
        const columns = dimension === 'volume' ? samples(2, 4) : samples(3, 7);
        const rows = dimension === 'length' ? 1 : samples(2, 3);
        const layers = dimension === 'volume' ? samples(2, 3) : 1;
        const unitSize = dimension === 'length' ? samples(2, 7) : dimension === 'area' ? samples(2, 3) ** 2 : 8;
        const count = columns * rows * layers;
        return {data: {kind: 'repeated-unit-model', dimension, columns, rows, layers, unitSize, count, measure: count * unitSize}};
    }
}
