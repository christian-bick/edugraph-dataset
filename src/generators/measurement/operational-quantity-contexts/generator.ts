import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {OperationalQuantityContextProblem} from '../../../types/problems.ts';
import {OperationalQuantityContextsGeneratorSchema, type OperationalQuantityContextsGeneratorConfig} from './spec.ts';

const id = 'operational-quantity-contexts';
const draw = (min: number, max: number) => min + Math.floor(random() * (max - min + 1));
const stations = ['Alder Park', 'Riverside', 'Maple Road', 'Market Square'] as const;
const occupancies = [[1, 2], [2, 3], [3, 4], [4, 5], [5, 6]] as const;

export class OperationalQuantityContextsGenerator implements ProblemGenerator<OperationalQuantityContextProblem, OperationalQuantityContextsGeneratorConfig> {
    readonly type: AbstractProblem['type'] = 'measurement';
    readonly schema = OperationalQuantityContextsGeneratorSchema;

    generate(config: OperationalQuantityContextsGeneratorConfig): ProblemStub<OperationalQuantityContextProblem> {
        validateConfigFields(id, config, ['measure']);
        const windowStartMinute = 15 * draw(28, 35);
        const survey = {station: stations[draw(0, stations.length - 1)]!, service: 'weekday-eastbound' as const,
            windowStartMinute, windowEndMinute: windowStartMinute + 15};
        const kind = config.measure;
        switch (kind) {
            case 'boarding-count': {
                const frontDoorEntries = draw(3, 18);
                const rearDoorEntries = draw(2, 16);
                return {data: {...survey, kind, observation: 'doors-open-to-close', frontDoorEntries, rearDoorEntries,
                    exits: draw(1, 12), passengerEntries: frontDoorEntries + rearDoorEntries}};
            }
            case 'seat-occupancy': {
                const [numerator, denominator] = occupancies[draw(0, occupancies.length - 1)]!;
                const scale = draw(7, 12);
                return {data: {...survey, kind, observation: 'doors-close', occupiedSeats: numerator * scale,
                    usableSeats: denominator * scale, standingPassengers: draw(1, 9), occupancy: {numerator, denominator}}};
            }
            case 'standing-density': {
                const zoneLengthMetres = draw(3, 6);
                const zoneWidthMetres = draw(2, 3);
                const areaSquareMetres = zoneLengthMetres * zoneWidthMetres;
                const passengersPerSquareMetre = draw(2, 4);
                return {data: {...survey, kind, observation: 'doors-close', zoneLengthMetres, zoneWidthMetres,
                    standingInZone: passengersPerSquareMetre * areaSquareMetres, seatedOutsideZone: draw(5, 18),
                    areaSquareMetres, passengersPerSquareMetre}};
            }
            default: throw new GeneratorValidationError(id, 'Unknown operational measure.');
        }
    }
}
