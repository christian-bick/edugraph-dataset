import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import {chooseWeightedIndex} from '../../../lib/weighted-choice.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {FractionBenchmarkArithmeticProblem} from '../../../types/problems.ts';
import {FractionBenchmarkArithmeticGeneratorSchema, type FractionBenchmarkArithmeticGeneratorConfig} from './spec.ts';
import {benchmarkFrames} from './domain.ts';
import {benchmarkProfiles} from './profiles.ts';

export class FractionBenchmarkArithmeticGenerator implements ProblemGenerator<FractionBenchmarkArithmeticProblem, FractionBenchmarkArithmeticGeneratorConfig> {
    type: AbstractProblem['type'] = 'fraction';
    schema = FractionBenchmarkArithmeticGeneratorSchema;

    generate(config: FractionBenchmarkArithmeticGeneratorConfig): ProblemStub<FractionBenchmarkArithmeticProblem> {
        validateConfigFields('fraction-benchmark-arithmetic', config, ['numberProfile']);
        const selected = config.numberProfile!;
        const group = benchmarkProfiles.find(({value}) => value.operation === selected.operation
            && value.approximationModel === selected.approximationModel && value.groupIndex === selected.groupIndex);
        if (!group) throw new GeneratorValidationError('fraction-benchmark-arithmetic', 'Choose an admitted benchmark arithmetic profile.');
        const frames = benchmarkFrames[selected.operation];
        const choice = chooseWeightedIndex(group.indices.map(i => frames[i]!.units), random);
        const {units: _units, approximation, ...data} = frames[group.indices[choice]!]!;
        return {data: structuredClone(selected.approximationModel === 'nearest-quarter' ? {...data, approximation} : data)};
    }
}
