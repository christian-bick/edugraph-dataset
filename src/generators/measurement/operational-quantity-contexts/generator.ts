import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {transitProfiles} from './domain.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {OperationalQuantityContextProblem} from '../../../types/problems.ts';
import {OperationalQuantityContextsGeneratorSchema, type OperationalQuantityContextsGeneratorConfig} from './spec.ts';

const id = 'operational-quantity-contexts';
const draw = (min: number, max: number) => min + Math.floor(random() * (max - min + 1));
const stations = ['Alder Park', 'Riverside', 'Maple Road', 'Market Square'] as const;
export class OperationalQuantityContextsGenerator implements ProblemGenerator<OperationalQuantityContextProblem, OperationalQuantityContextsGeneratorConfig> {
    readonly type: AbstractProblem['type'] = 'measurement';
    readonly schema = OperationalQuantityContextsGeneratorSchema;

    generate(config: OperationalQuantityContextsGeneratorConfig): ProblemStub<OperationalQuantityContextProblem> {
        validateConfigFields(id, config, ['measure']);
        const profile = transitProfiles[config.measure!];
        if (!profile || !Number.isInteger(config.measure)) throw new GeneratorValidationError(id, 'Unknown operational measure.');
        const windowStartMinute = 15 * draw(28, 35);
        const survey = {station: stations[draw(0, stations.length - 1)]!, service: 'weekday-eastbound' as const,
            windowStartMinute, windowEndMinute: windowStartMinute + 15};
        const index = draw(0, profile.rows.length - 1);
        switch (profile.kind) {
            case 'boarding-count':
                return {data: {...survey, kind: profile.kind, observation: 'doors-open-to-close',
                    ...profile.rows[index]!, exits: draw(1, 12)}};
            case 'seat-occupancy': {
                const {occupiedSeats, usableSeats, numerator, denominator} = profile.rows[index]!;
                return {data: {...survey, kind: profile.kind, observation: 'doors-close', occupiedSeats,
                    usableSeats, standingPassengers: draw(1, 9), occupancy: {numerator, denominator}}};
            }
            case 'standing-density':
                return {data: {...survey, kind: profile.kind, observation: 'doors-close',
                    ...profile.rows[index]!, seatedOutsideZone: draw(5, 18)}};
        }
    }
}
