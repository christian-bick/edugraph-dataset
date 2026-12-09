import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import type {ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {RandomizedTreatmentProblem} from '../../../types/problems.ts';
import {pick, randomInteger} from '../../ratio/helpers.ts';
import {frequencyCounts, treatmentAllocation} from '../inference-simulation-helpers.ts';
import {
    RandomizedTreatmentOutcomesGeneratorSchema,
    type RandomizedTreatmentOutcomesGeneratorConfig as Config
} from './spec.ts';

const generatorId = 'randomized-treatment-outcomes';
export class RandomizedTreatmentOutcomesGenerator implements ProblemGenerator<RandomizedTreatmentProblem, Config> {
    type = 'statistics' as const;
    schema = RandomizedTreatmentOutcomesGeneratorSchema;
    generate(config: Config): ProblemStub<RandomizedTreatmentProblem> {
        validateConfigFields(generatorId, config, ['profile']);
        const profile = config.profile;
        if (profile !== 'mean' && profile !== 'proportion' && profile !== 'randomization')
            throw new GeneratorValidationError(generatorId, 'Choose a treatment contrast.');
        const statistic = profile === 'randomization' ? pick(['mean', 'proportion'] as const) : profile;
        const groupSize = pick([4, 5]),
            assignedA = treatmentAllocation(groupSize);
        const [low, high] =
            statistic === 'mean'
                ? pick([
                      [6, 10],
                      [4, 8],
                      [6, 8]
                  ] as const)
                : [0, 1];
        const score = (n: number) => Array.from({length: groupSize}, (_, i) => (i < n ? high : low));
        const extremeContrast = pick([true, false]);
        const counts = extremeContrast
            ? pick([
                  [groupSize, 0],
                  [0, groupSize]
              ] as const)
            : ([randomInteger(1, groupSize - 1), randomInteger(1, groupSize - 1)] as const);
        const groups = [score(counts[0]), score(counts[1])] as const;
        const sum = (values: readonly number[]) => values.reduce((a, b) => a + b, 0);
        const groupSums = [sum(groups[0]), sum(groups[1])] as const,
            difference = groupSums[0] - groupSums[1];
        let a = 0,
            b = 0;
        const outcomes = Array.from({length: 2 * groupSize}, (_, i) =>
            assignedA.includes(i) ? groups[0][a++]! : groups[1][b++]!
        );
        const total = sum(outcomes);
        const allocations = Array.from({length: 99}, () => treatmentAllocation(groupSize));
        const differences = allocations.map(ids => 2 * sum(ids.map(i => outcomes[i]!)) - total);
        const tail = pick(['greater', 'less', 'two-sided'] as const);
        const extreme = differences.filter(v =>
            tail === 'greater' ? v >= difference : tail === 'less' ? v <= difference : Math.abs(v) >= Math.abs(difference)
        ).length;
        const alphaPercent = 5;
        return {
            data: {
                kind: 'randomized-treatment-outcomes',
                statistic,
                groupSize,
                outcomes,
                assignedA,
                groups,
                groupSums,
                difference,
                allocations,
                differences,
                reference: frequencyCounts(differences).map(([difference, count]) => ({difference, count})),
                tail,
                extreme,
                alphaPercent,
                significant: 100 * (extreme + 1) <= alphaPercent * (1 + allocations.length)
            }
        };
    }
}
export default new RandomizedTreatmentOutcomesGenerator();
