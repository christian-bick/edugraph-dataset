import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {PlaneAngleTheoremProblem} from '../../../types/problems.ts';
import {PlaneAngleTheoremRelationsGeneratorSchema, type PlaneAngleTheoremRelationsGeneratorConfig} from './spec.ts';

const id = 'plane-angle-theorem-relations';
const draw = (count: number) => Math.floor(random() * count);
const supported = ['angle-sum', 'exterior-angle', 'parallel-transversal', 'aa'] as const;

export class PlaneAngleTheoremRelationsGenerator implements ProblemGenerator<PlaneAngleTheoremProblem, PlaneAngleTheoremRelationsGeneratorConfig> {
    readonly type: AbstractProblem['type'] = 'shape';
    readonly schema = PlaneAngleTheoremRelationsGeneratorSchema;

    generate(config: PlaneAngleTheoremRelationsGeneratorConfig): ProblemStub<PlaneAngleTheoremProblem> {
        validateConfigFields(id, config, ['theorem']);
        if (!config.theorem || !supported.includes(config.theorem)) throw new GeneratorValidationError(id, 'Unsupported theorem.');
        const triangle = [[0, 0], [8, 0], [2 + draw(3), 4 + draw(3)]] as const;
        const cases = ['corresponding', 'alternate', 'same-side'] as const;
        return {data: {kind: id, theorem: config.theorem, triangle, dilation: random() < 0.5 ? 2 : 1.5,
            transversalAngles: cases[draw(cases.length)]!}};
    }
}
