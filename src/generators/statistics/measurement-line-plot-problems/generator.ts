import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import {chooseWeightedIndex} from '../../../lib/weighted-choice.ts';
import {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import {MeasurementLinePlotFractionProblem} from '../../../types/problems.ts';
import {MeasurementLinePlotProblemsGeneratorConfig, MeasurementLinePlotProblemsGeneratorSchema} from './spec.ts';
import {measurementLinePlotProfiles} from './profiles.ts';

export class MeasurementLinePlotProblemsGenerator implements ProblemGenerator<
    MeasurementLinePlotFractionProblem, MeasurementLinePlotProblemsGeneratorConfig
> {
    type: AbstractProblem['type'] = 'statistics';
    schema = MeasurementLinePlotProblemsGeneratorSchema;

    generate(config: MeasurementLinePlotProblemsGeneratorConfig): ProblemStub<MeasurementLinePlotFractionProblem> {
        validateConfigFields('measurement-line-plot-problems', config, ['numberProfile']);
        const entry = measurementLinePlotProfiles.find(candidate => candidate.profile.id === config.numberProfile?.id);
        if (!entry || entry.profile.denominator !== config.numberProfile?.denominator
            || entry.profile.operation !== config.numberProfile?.operation) {
            throw new GeneratorValidationError('measurement-line-plot-problems', 'Expected a complete admitted number profile.');
        }
        const candidate = entry.candidates[chooseWeightedIndex(entry.candidates.map(item => item.mass), random)]!;
        const data = structuredClone(candidate.data);
        const numerators = [...data.observationNumerators] as [number, number, number, number, number];
        for (let index = numerators.length - 1; index > 0; index--) {
            const swapIndex = Math.floor(random() * (index + 1));
            [numerators[index], numerators[swapIndex]] =
                [numerators[swapIndex]!, numerators[index]!];
        }
        return {data: {...data, observationNumerators: numerators}};
    }
}
