import {random} from '../../../lib/random.ts';
import type {UnshiftedSineModelProblem} from '../../../types/contextual-function-workspace.ts';
import type {ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import {type UnshiftedSineModelsGeneratorConfig, UnshiftedSineModelsGeneratorSchema} from './spec.ts';

const periods = [4, 6, 8, 10, 12, 14, 16, 20] as const;

export class UnshiftedSineModelsGenerator implements ProblemGenerator<UnshiftedSineModelProblem, UnshiftedSineModelsGeneratorConfig> {
    type = 'arithmetic' as const;
    schema = UnshiftedSineModelsGeneratorSchema;

    generate(): ProblemStub<UnshiftedSineModelProblem> {
        return {data: {kind: 'unshifted-sine-model', amplitude: 2 + Math.floor(random() * 9),
            period: periods[Math.floor(random() * periods.length)]!,
            phase: random() < 0.5 ? 'early-descent' : 'returning'}};
    }
}
