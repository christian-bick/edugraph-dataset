import {validateConfigFields, GeneratorValidationError} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {ModelReferenceProblem} from '../../../types/problems.ts';
import {pick, randomInteger} from '../../ratio/helpers.ts';
import {ModelReferenceOutcomesGeneratorSchema, type ModelReferenceOutcomesGeneratorConfig as Config} from './spec.ts';

const generatorId = 'model-reference-outcomes';

/** Counts ordered strings of equally likely elementary outcomes giving each possible number of successes. */
function exactCounts(n: number, success: number, total: number): number[] {
    let counts = [1];
    for (let i = 0; i < n; i++) {
        const next = Array<number>(i + 2).fill(0);
        counts.forEach((v, k) => {
            next[k]! += v * (total - success);
            next[k + 1]! += v * success;
        });
        counts = next;
    }
    return counts;
}
export class ModelReferenceOutcomesGenerator implements ProblemGenerator<ModelReferenceProblem, Config> {
    type = 'statistics' as const;
    schema = ModelReferenceOutcomesGeneratorSchema;
    generate(config: Config): ProblemStub<ModelReferenceProblem> {
        validateConfigFields(generatorId, config, ['reference']);
        if (config.reference !== 'computed' && config.reference !== 'simulated')
            throw new GeneratorValidationError(generatorId, 'Choose a model-reference method.');
        const device = pick(['coin', 'spinner'] as const);
        const totalParts = device === 'coin' ? 2 : 4,
            successParts = device === 'coin' ? 1 : pick([1, 2, 3]);
        const sampleSize = pick([4, 5, 6, 8]),
            p = successParts / totalParts,
            expectedCount = sampleSize * p;
        const tail = pick(['upper', 'lower', 'two-sided'] as const),
            observedCount = randomInteger(0, sampleSize);
        // The observed run is supplied for comparison. Its probability under the proposed model is being assessed.
        const observed = Array.from({length: sampleSize}, (_, i) => i < observedCount);
        for (let i = observed.length - 1; i > 0; i--) {
            const j = randomInteger(0, i);
            [observed[i], observed[j]] = [observed[j]!, observed[i]!];
        }
        const exact = exactCounts(sampleSize, successParts, totalParts);
        const extremeCounts = exact
            .map((_, k) => k)
            .filter(k =>
                tail === 'upper'
                    ? k >= observedCount
                    : tail === 'lower'
                      ? k <= observedCount
                      : Math.abs(k - expectedCount) >= Math.abs(observedCount - expectedCount)
            );
        const exactExtreme = extremeCounts.reduce((sum, k) => sum + exact[k]!, 0);
        const replicates: number[] = [],
            simulation = Array<number>(sampleSize + 1).fill(0);
        // Both views of evidence are valid for every record, with extra replication on the simulation profile.
        const runs = config.reference === 'simulated' ? 200 : 100;
        for (let r = 0; r < runs; r++) {
            let count = 0;
            for (let i = 0; i < sampleSize; i++) if (random() < p) count++;
            replicates.push(count);
            simulation[count]!++;
        }
        return {
            data: {
                kind: 'model-reference-outcomes',
                device,
                successParts,
                totalParts,
                sampleSize,
                observed,
                observedCount,
                tail,
                expectedCount,
                extremeCounts,
                exact,
                exactTotal: totalParts ** sampleSize,
                exactExtreme,
                simulation,
                replicates,
                simulationExtreme: extremeCounts.reduce((sum, k) => sum + simulation[k]!, 0),
                thresholdPercent: 5
            }
        };
    }
}
export default new ModelReferenceOutcomesGenerator();
