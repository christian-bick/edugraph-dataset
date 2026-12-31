import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {MeasurementSetupProblem} from '../../../types/problems.ts';
import {type MeasurementSetupsGeneratorConfig, MeasurementSetupsGeneratorSchema, spec} from './spec.ts';

function draw(min: number, max: number): number {
    return min + Math.floor(random() * (max - min + 1));
}

function makeSetup(instrument: MeasurementSetupProblem['instrument']): MeasurementSetupProblem {
    const kind = 'measurement-setup';
    switch (instrument) {
        case 'ruler':
            return {kind, instrument, lengthCentimetres: draw(4, 10), scaleLengthCentimetres: 15,
                valid: {startCentimetres: 0}, alternate: {startCentimetres: draw(1, 4)}};
        case 'tape':
            return {kind, instrument, lengthCentimetres: draw(40, 78), scaleLengthCentimetres: 100,
                valid: {slackCentimetres: 0}, alternate: {slackCentimetres: draw(6, 14)}};
        case 'digital-clock': {
            const start = draw(7, 9) * 60 + draw(25, 36);
            const end = start + draw(6, 16);
            const gap = draw(1, 4);
            return {kind, instrument, eventMinutes: [start, end], valid: [start, end],
                alternate: random() < 0.5 ? [start - gap, end] : [start, end + gap]};
        }
        case 'digital-scale': {
            const containerGrams = draw(5, 15) * 10;
            const contentsGrams = draw(15, 45) * 10;
            return {kind, instrument, containerGrams, contentsGrams,
                valid: {emptyGrams: 0, loadedGrams: contentsGrams},
                alternate: {emptyGrams: containerGrams, loadedGrams: containerGrams + contentsGrams}};
        }
        case 'measuring-jug': {
            const capacityLitres = draw(6, 9);
            const fillLitres = draw(1, capacityLitres - 1);
            return {kind, instrument, capacityLitres, fillLitres, valid: {sightlineMarkLitres: fillLitres},
                alternate: {sightlineMarkLitres: fillLitres + (random() < 0.5 ? -1 : 1)}};
        }
        default:
            throw new GeneratorValidationError('measurement-setups', 'Expected one of the reviewed measurement instruments.');
    }
}

export class MeasurementSetupsGenerator implements ProblemGenerator<MeasurementSetupProblem, MeasurementSetupsGeneratorConfig> {
    readonly type: AbstractProblem['type'] = 'measurement';
    readonly schema = MeasurementSetupsGeneratorSchema;
    readonly spec = spec;

    generate(config: MeasurementSetupsGeneratorConfig): ProblemStub<MeasurementSetupProblem> {
        validateConfigFields('measurement-setups', config, ['instrument']);
        return {data: makeSetup(config.instrument!)};
    }
}
