import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import {measuredQuantityUnits} from '../../../types/problem-guards/measured-quantity-set.ts';
import type {MeasuredQuantitySetProblem} from '../../../types/problems.ts';
import {type MeasuredQuantitySetsGeneratorConfig, MeasuredQuantitySetsGeneratorSchema, measuredQuantityProfiles, spec} from './spec.ts';

const generatorId = 'measured-quantity-sets';

function takeAmount(available: number[]): number {
    return available.splice(Math.floor(random() * available.length), 1)[0]!;
}

export class MeasuredQuantitySetsGenerator implements ProblemGenerator<MeasuredQuantitySetProblem, MeasuredQuantitySetsGeneratorConfig> {
    readonly type: AbstractProblem['type'] = 'measurement';
    readonly schema = MeasuredQuantitySetsGeneratorSchema;
    readonly spec = spec;

    generate(config: MeasuredQuantitySetsGeneratorConfig): ProblemStub<MeasuredQuantitySetProblem> {
        validateConfigFields(generatorId, config, ['unit', 'profile']);
        const {unit, profile} = config;
        if (!measuredQuantityUnits.includes(unit!) || !measuredQuantityProfiles.some(([, value]) => value === profile)) {
            throw new GeneratorValidationError(generatorId, 'Expected one supported measurement unit and numerical relationship.');
        }

        const available = Array.from({length: 79}, (_, index) => 21 + index);
        const first = takeAmount(available);
        const second = profile === 'equal' ? first : takeAmount(available);
        // Comparison exposes only the first pair. Keep the companion values stable for that pair.
        const [third, fourth] = profile === 'order'
            ? [takeAmount(available), takeAmount(available)]
            : [available[0]!, available[1]!];
        let values: MeasuredQuantitySetProblem['values'] = [first, second, third, fourth];
        if ((profile === 'greater' && first < second) || (profile === 'less' && first > second)) {
            values = [second, first, third, fourth];
        }
        if (profile === 'order') {
            const ascending = first < second && second < third && third < fourth;
            const descending = first > second && second > third && third > fourth;
            if (ascending || descending) values = [first, third, second, fourth];
        }
        return {data: {kind: 'measured-quantity-set', unit: unit!, values}};
    }
}
