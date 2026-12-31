import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {ContextualMeasurementSourceProblem} from '../../../types/problems.ts';
import {type ContextualMeasurementSourcesGeneratorConfig, ContextualMeasurementSourcesGeneratorSchema} from './spec.ts';

const GENERATOR_ID = 'contextual-measurement-sources';
const drawInteger = (lower: number, upper: number): number => lower + Math.floor(random() * (upper - lower + 1));
const coin = () => random() < 0.5;

function evidence(first: number, second: number, requiredIncrementHundredths: number, limitStep: number) {
    const requiredMaximumHundredths = Math.max(first, second);
    const rangeFits = coin();
    const resolutionFits = coin();
    const maximumHundredths = rangeFits
        ? 50 * (Math.ceil(requiredMaximumHundredths / 50) + 1)
        : 50 * Math.floor((requiredMaximumHundredths - 1) / 50);
    const incrementHundredths = resolutionFits ? requiredIncrementHundredths : 2 * requiredIncrementHundredths;
    const totalHundredths = first + second;
    const limitHundredths = totalHundredths + drawInteger(-3, 3) * limitStep;
    return {
        method: {maximumHundredths, incrementHundredths, requiredMaximumHundredths, requiredIncrementHundredths, rangeFits, resolutionFits},
        outcome: {totalHundredths, limitHundredths, withinLimit: totalHundredths <= limitHundredths, proposedWithinLimit: coin()}
    };
}

export class ContextualMeasurementSourcesGenerator implements ProblemGenerator<
    ContextualMeasurementSourceProblem, ContextualMeasurementSourcesGeneratorConfig
> {
    readonly type: AbstractProblem['type'] = 'measurement';
    readonly schema = ContextualMeasurementSourcesGeneratorSchema;

    generate(config: ContextualMeasurementSourcesGeneratorConfig): ProblemStub<ContextualMeasurementSourceProblem> {
        validateConfigFields(GENERATOR_ID, config, ['measure']);
        const {measure} = config;
        const kind = 'contextual-measurement-source';
        if (measure === 'length') {
            const first = {lengthHundredths: drawInteger(24, 44) * 5, widthHundredths: drawInteger(7, 13) * 5};
            const second = {lengthHundredths: drawInteger(16, 32) * 5, widthHundredths: drawInteger(6, 14) * 5};
            const {method, outcome} = evidence(first.lengthHundredths, second.lengthHundredths, 5, 5);
            return {data: {kind, measure, unit: 'm', objects: [first, second], outcome,
                method: {...method, setup: coin() ? 'zero-aligned' : 'offset-end-reading'}}};
        }
        if (measure === 'mass') {
            const first = {loadedHundredths: drawInteger(23, 50) * 25, emptyHundredths: drawInteger(4, 7) * 25};
            const second = {loadedHundredths: drawInteger(16, 36) * 25, emptyHundredths: drawInteger(3, 6) * 25};
            const {method, outcome} = evidence(first.loadedHundredths, second.loadedHundredths, 10, 25);
            return {data: {kind, measure, unit: 'kg', objects: [first, second], outcome,
                method: {...method, setup: coin() ? 'fully-supported' : 'partly-supported'}}};
        }
        throw new GeneratorValidationError(GENERATOR_ID, 'Expected length or mass measurements.');
    }
}
