import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {MeasurementNumberLineProblem} from '../../../types/problems.ts';
import {buildMeasurementLine, measurementLineFrameAt} from './numeric-domain.ts';
import {measurementLineProfiles} from './profiles.ts';
import {MeasurementNumberLineGeneratorSchema, type MeasurementNumberLineGeneratorConfig} from './spec.ts';

export class MeasurementNumberLineGenerator implements ProblemGenerator<MeasurementNumberLineProblem, MeasurementNumberLineGeneratorConfig> {
    type: AbstractProblem['type'] = 'measurement';
    schema = MeasurementNumberLineGeneratorSchema;

    generate(config: MeasurementNumberLineGeneratorConfig): ProblemStub<MeasurementNumberLineProblem> {
        validateConfigFields('measurement-number-line', config, ['numberProfile']);
        const profile = config.numberProfile!;
        const admitted = measurementLineProfiles.find(({value}) => value.measurementKind === profile.measurementKind
            && value.numberKind === profile.numberKind && Object.entries(value.range).every(([key, bound]) => profile.range?.[key as keyof typeof value.range] === bound)
            && Array.isArray(profile.tickets) && value.tickets.length === profile.tickets.length
            && value.tickets.every((ticket, i) => ticket === profile.tickets[i]))?.value;
        if (!admitted) throw new GeneratorValidationError('measurement-number-line', 'Choose a complete measurement-line number profile.');
        const {measurementKind, numberKind, range, tickets} = admitted;
        const ticket = tickets[Math.floor(random() * tickets.length)]!;
        return {data: buildMeasurementLine(measurementKind, numberKind, measurementLineFrameAt(numberKind, range, ticket))};
    }
}
