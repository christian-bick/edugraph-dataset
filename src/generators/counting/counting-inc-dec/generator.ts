import {validateConfigFields} from '../../../lib/errors.ts';
import {createCanonicalNumericRange, type CanonicalNumericRange} from '../../../lib/canonical-numeric-range.ts';
import {random} from '../../../lib/random.ts';
import {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import {CountingNeighborRelation, CountingOneOffsetProblem} from '../../../types/problems.ts';
import {CountingIncDecGeneratorConfig, CountingIncDecGeneratorSchema, MAX_WHOLE_NUMBER_NEIGHBOR} from './spec.ts';
import {buildCountingOffsetProblem, generateCountingOffset} from '../counting-offset.ts';

const interiorBoundaries = [10, 100, 1000, 10000, 100000] as const;
const wholeNumberRange = createCanonicalNumericRange(MAX_WHOLE_NUMBER_NEIGHBOR);

function wholeNumberNeighbors(
    direction: CountingOneOffsetProblem['incDecType'], range: CanonicalNumericRange
): CountingOneOffsetProblem | null {
    if (range.min !== wholeNumberRange.min || range.maximumAbove !== wholeNumberRange.maximumAbove
        || range.minimumBelow !== wholeNumberRange.minimumBelow) return null;

    function neighborAt(upper: number): CountingNeighborRelation {
        return direction === 'inc' ? {start: upper - 1, neighbor: upper} : {start: upper, neighbor: upper - 1};
    }

    const crossing = interiorBoundaries[Math.floor(random() * interiorBoundaries.length)]!;
    return {
        ...buildCountingOffsetProblem(neighborAt(crossing).start, direction, 1, range.max),
        endpointNeighbors: [neighborAt(1), neighborAt(range.max)]
    };
}

export class CountingIncDecGenerator implements ProblemGenerator<CountingOneOffsetProblem, CountingIncDecGeneratorConfig> {
    type: AbstractProblem['type'] = 'counting';
    schema = CountingIncDecGeneratorSchema;

    generate(config: CountingIncDecGeneratorConfig): ProblemStub<CountingOneOffsetProblem> | null {
        validateConfigFields('counting-inc-dec', config, ['range', 'direction']);
        if (config.range?.max === MAX_WHOLE_NUMBER_NEIGHBOR) {
            if (config.direction !== 'inc' && config.direction !== 'dec') return null;
            const data = wholeNumberNeighbors(config.direction, config.range);
            return data && {data};
        }
        return generateCountingOffset(config, 1, 'unrestricted', config.range);
    }
}
