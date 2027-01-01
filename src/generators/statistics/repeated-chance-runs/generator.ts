import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import {isRepeatedChanceRunsProblem, observationExperiments, simulationExperiments} from '../../../types/problem-guards/repeated-chance-runs.ts';
import type {ChanceRun, ChanceRunBatch, RepeatedChanceRunsProblem} from '../../../types/repeated-chance-runs.ts';
import {type RepeatedChanceRunsGeneratorConfig, RepeatedChanceRunsGeneratorSchema, spec} from './spec.ts';

function draw(min: number, max: number): number {
    return min + Math.floor(random() * (max - min + 1));
}

function trials(count: number, probability: number): ChanceRun {
    let hits = 0;
    for (let trial = 0; trial < count; trial++) hits += Number(random() < probability);
    return {hits, trials: count};
}

function simulate(): Extract<RepeatedChanceRunsProblem, {source: 'simulation'}> {
    const experiment = simulationExperiments[draw(0, simulationExperiments.length - 1)]!;
    const benchmark = [{numerator: 2, denominator: 5}, {numerator: 1, denominator: 2}, {numerator: 3, denominator: 5}][draw(0, 2)]!;
    const probability = benchmark.numerator / benchmark.denominator + draw(-12, 12) / 100;
    const run = (count: number, minimumDiscarded: number) => ({...trials(count, probability), discarded: draw(minimumDiscarded, 4)});
    return {kind: 'repeated-chance-runs', source: 'simulation', experiment, benchmark,
        runs: [run(draw(14, 22), 1), run(draw(27, 38), 0), run(draw(45, 59), 0)]};
}

function observe(): Extract<RepeatedChanceRunsProblem, {source: 'observation'}> {
    const experiment = observationExperiments[draw(0, observationExperiments.length - 1)]!;
    const model = {eventOutcomes: draw(3, 7), equiprobableOutcomes: 10};
    const probability = model.eventOutcomes / model.equiprobableOutcomes;
    const batch = (size: number): ChanceRunBatch => [trials(size, probability), trials(size, probability),
        trials(size, probability), trials(size, probability)];
    return {kind: 'repeated-chance-runs', source: 'observation', experiment, model,
        batches: [batch(draw(8, 15)), batch(draw(55, 85))]};
}

export class RepeatedChanceRunsGenerator implements ProblemGenerator<RepeatedChanceRunsProblem, RepeatedChanceRunsGeneratorConfig> {
    readonly type: AbstractProblem['type'] = 'statistics';
    readonly schema = RepeatedChanceRunsGeneratorSchema;
    readonly spec = spec;

    generate(config: RepeatedChanceRunsGeneratorConfig): ProblemStub<RepeatedChanceRunsProblem> {
        validateConfigFields(this.spec.generatorId, config, ['source']);
        const source = config.source;
        if (source !== 'simulation' && source !== 'observation') {
            throw new GeneratorValidationError(this.spec.generatorId, 'Choose simulated runs or repeated observed batches.');
        }
        // Exclude the rare sample with no variation because it cannot support a comparison across rates.
        for (let attempt = 0; attempt < 20; attempt++) {
            const data = source === 'simulation' ? simulate() : observe();
            if (isRepeatedChanceRunsProblem(data)) return {data};
        }
        throw new GeneratorValidationError(this.spec.generatorId, 'Expected valid runs with more than one observed rate.');
    }
}
