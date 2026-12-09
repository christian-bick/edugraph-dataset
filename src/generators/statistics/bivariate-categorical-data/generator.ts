import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {BivariateCategoricalDataProblem} from '../../../types/problems.ts';
import {categoricalEventSample} from '../../../types/problem-guards/categorical-event-sample.ts';
import {drawBivariateCategoricalTable} from '../bivariate-categorical-table-draw.ts';
import {BivariateCategoricalDataGeneratorSchema, type BivariateCategoricalDataGeneratorConfig} from './spec.ts';

const generatorId = 'bivariate-categorical-data';

export class BivariateCategoricalDataGenerator implements ProblemGenerator<BivariateCategoricalDataProblem, BivariateCategoricalDataGeneratorConfig> {
    type: AbstractProblem['type'] = 'statistics';
    schema = BivariateCategoricalDataGeneratorSchema;

    generate(config: BivariateCategoricalDataGeneratorConfig): ProblemStub<BivariateCategoricalDataProblem> {
        validateConfigFields(generatorId, config, ['measure']);
        const {measure} = config;
        const event = measure === 'independence' || measure === 'conditional-estimate';
        if (!event && measure !== 'counts' && measure !== 'relative' && measure !== 'conditional') {
            throw new GeneratorValidationError(generatorId, 'Choose a supported measure.');
        }
        const data = drawBivariateCategoricalTable(event ? 'counts' : measure);
        if (!event) return {data};
        const group = random() < 0.5 ? 0 : 1;
        return {data:{...data,eventSample:categoricalEventSample(data,group)}};
    }
}

export default new BivariateCategoricalDataGenerator();
