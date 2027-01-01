import {validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {RationalRootBoundaryProblem} from '../../../types/rational-root-boundary.ts';
import {RationalRootBoundariesGeneratorSchema, type RationalRootBoundariesGeneratorConfig as Config} from './spec.ts';

const id = 'rational-root-boundaries';

export class RationalRootBoundariesGenerator implements ProblemGenerator<RationalRootBoundaryProblem, Config> {
    type: AbstractProblem['type'] = 'arithmetic';
    schema = RationalRootBoundariesGeneratorSchema;

    generate(config: Config): ProblemStub<RationalRootBoundaryProblem> {
        validateConfigFields(id, config, []);
        const root = 1 + Math.floor(random() * 12);
        const lower = {root, area: root ** 2};
        const upper = {root: root + 1, area: (root + 1) ** 2};
        const radicand = lower.area + 1 + Math.floor(random() * (upper.area - lower.area - 1));
        return {data: {kind: 'rational-root-boundary', radicand, neighboringSquares: [lower, upper]}};
    }
}
