import {createCanonicalNumericRange} from '../../../lib/canonical-numeric-range.ts';
import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import {WHOLE_NUMBER_INTERVAL_MAXIMUM} from '../../../types/problem-guards/whole-number-interval.ts';
import type {WholeNumberInterval, WholeNumberIntervalProblem} from '../../../types/problems.ts';
import {type WholeNumberIntervalGeneratorConfig, WholeNumberIntervalGeneratorSchema} from './spec.ts';

const generatorId = 'whole-number-interval';
const expectedRange = createCanonicalNumericRange(WHOLE_NUMBER_INTERVAL_MAXIMUM);
const INTERIOR_STEPS = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1_000, 2_000, 5_000, 10_000, 20_000, 50_000, 100_000];
const ENDPOINT_STEPS = [1_000, 2_000, 5_000, 10_000, 20_000, 50_000, 100_000];

function drawInteger(minimum: number, maximum: number): number {
    return minimum + Math.floor(random() * (maximum - minimum + 1));
}

function makeInterval(first: number, step: number, tickCount: number, pointIndex: number): WholeNumberInterval {
    const laterTicks = Array.from({length: tickCount - 3}, (_, index) => first + (index + 3) * step);
    return {ticks: [first, first + step, first + 2 * step, ...laterTicks], pointIndex};
}

export class WholeNumberIntervalGenerator implements ProblemGenerator<WholeNumberIntervalProblem, WholeNumberIntervalGeneratorConfig> {
    type: AbstractProblem['type'] = 'arithmetic';
    schema = WholeNumberIntervalGeneratorSchema;

    generate(config: WholeNumberIntervalGeneratorConfig): ProblemStub<WholeNumberIntervalProblem> {
        validateConfigFields(generatorId, config, ['range']);
        const range = config.range!;
        if (range.min !== expectedRange.min || range.max !== expectedRange.max
            || range.maximumAbove !== expectedRange.maximumAbove || range.minimumBelow !== expectedRange.minimumBelow) {
            throw new GeneratorValidationError(generatorId, 'Expected the canonical range through one million.');
        }

        // A small positive anchor prevents a positive lower descriptor for the whole task.
        const interiorFirst = drawInteger(1, range.minimumBelow - 1);
        const interiorStep = INTERIOR_STEPS[drawInteger(0, INTERIOR_STEPS.length - 1)]!;
        const interiorCount = drawInteger(4, 7);
        const interior = makeInterval(interiorFirst, interiorStep, interiorCount, drawInteger(2, interiorCount - 2));

        const endpointStep = ENDPOINT_STEPS[drawInteger(0, ENDPOINT_STEPS.length - 1)]!;
        const endpointCount = drawInteger(3, 7);
        const endpoint = makeInterval(range.max - (endpointCount - 1) * endpointStep,
            endpointStep, endpointCount, endpointCount - 1);

        return {data: {kind: 'whole-number-interval', intervals: [interior, endpoint]}};
    }
}
