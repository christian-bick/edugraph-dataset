import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import {countPaths, type JointCountMatrix, jointCount, modelPaths, restrictPaths, type TwoStageExperimentProblem,
    type FirstOutcome, type SecondOutcome, type TwoStageQuery, twoStageContexts} from '../../../types/two-stage-experiments.ts';
import {type TwoStageExperimentsGeneratorConfig, TwoStageExperimentsGeneratorSchema, spec} from './spec.ts';

function draw(min: number, max: number): number {
    return min + Math.floor(random() * (max - min + 1));
}

function choose<T>(values: readonly T[]): T {
    return values[draw(0, values.length - 1)]!;
}

function conditioningQuery(counts: JointCountMatrix, kind: 'conditioning' | 'reverse'): TwoStageQuery {
    const total = countPaths(counts, modelPaths);
    const path = choose(modelPaths.filter(candidate => {
        const first = countPaths(counts, restrictPaths({stage: 0, outcome: candidate[0]}));
        const second = countPaths(counts, restrictPaths({stage: 1, outcome: candidate[1]}));
        return kind === 'conditioning' ? first !== second : jointCount(counts, candidate) * total !== first * second;
    }));
    return kind === 'conditioning' ? {kind, path, given: draw(0, 1) ? 1 : 0} : {kind, path};
}

export class TwoStageExperimentsGenerator implements ProblemGenerator<TwoStageExperimentProblem, TwoStageExperimentsGeneratorConfig> {
    readonly type: AbstractProblem['type'] = 'statistics';
    readonly schema = TwoStageExperimentsGeneratorSchema;
    readonly spec = spec;

    generate(config: TwoStageExperimentsGeneratorConfig): ProblemStub<TwoStageExperimentProblem> {
        validateConfigFields(this.spec.generatorId, config, ['relation']);
        const kind = config.relation;
        if (kind !== 'joint' && kind !== 'conditioning' && kind !== 'reverse') {
            throw new GeneratorValidationError(this.spec.generatorId, 'Choose a supported joint, conditional, or reverse probability relation.');
        }
        // The first and last groups have different outcome rates, so a later result can change a prior.
        const counts: JointCountMatrix = [[draw(9, 15), draw(2, 7)], [draw(4, 8), draw(5, 11)], [draw(2, 5), draw(9, 14)]];
        const context = choose(Object.keys(twoStageContexts) as (keyof typeof twoStageContexts)[]);
        const frame = {kind: 'two-stage-experiments', context, counts} as const;
        if (kind !== 'joint') return {data: {...frame, query: conditioningQuery(counts, kind)}};
        const groups = [0, 1, 2] as const;
        const first: FirstOutcome = choose(groups);
        const second: FirstOutcome = choose(groups.filter(row => row !== first));
        const outcome: SecondOutcome = draw(0, 1) ? 1 : 0;
        return {data: {...frame, query: {kind, paths: [[first, outcome], [second, outcome === 0 ? 1 : 0]]}}};
    }
}
