import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {PythagoreanProofProblem} from '../../../types/problems.ts';
import {PythagoreanProofRelationsGeneratorSchema, type PythagoreanProofRelationsGeneratorConfig} from './spec.ts';

const id = 'pythagorean-proof-relations';
const draw = (count: number) => Math.floor(random() * count);
const supported = ['forward', 'converse'] as const;

export class PythagoreanProofRelationsGenerator implements ProblemGenerator<PythagoreanProofProblem, PythagoreanProofRelationsGeneratorConfig> {
    readonly type: AbstractProblem['type'] = 'shape';
    readonly schema = PythagoreanProofRelationsGeneratorSchema;

    generate(config: PythagoreanProofRelationsGeneratorConfig): ProblemStub<PythagoreanProofProblem> {
        validateConfigFields(id, config, ['direction']);
        if (!config.direction || !supported.includes(config.direction)) throw new GeneratorValidationError(id, 'Unsupported direction.');
        const firstLeg = 3 + draw(4);
        const candidate = 3 + draw(4);
        const secondLeg = candidate >= firstLeg ? candidate + 1 : candidate;
        return {data: {kind: id, direction: config.direction, firstLeg, secondLeg}};
    }
}
