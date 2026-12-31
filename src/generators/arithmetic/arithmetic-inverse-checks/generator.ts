import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import {buildArithmeticInverseCheck} from '../../../types/problem-guards/arithmetic-inverse-check.ts';
import type {ArithmeticInverseCheckProblem} from '../../../types/problems.ts';
import {inverseCheckFrames} from './domain.ts';
import {type ArithmeticInverseChecksGeneratorConfig, ArithmeticInverseChecksGeneratorSchema, spec} from './spec.ts';

const generatorId = 'arithmetic-inverse-checks';

export class ArithmeticInverseChecksGenerator implements ProblemGenerator<ArithmeticInverseCheckProblem, ArithmeticInverseChecksGeneratorConfig> {
    readonly type: AbstractProblem['type'] = 'arithmetic';
    readonly schema = ArithmeticInverseChecksGeneratorSchema;
    readonly spec = spec;

    generate(config: ArithmeticInverseChecksGeneratorConfig): ProblemStub<ArithmeticInverseCheckProblem> {
        validateConfigFields(generatorId, config, ['profile']);
        const profile = config.profile!;
        if (!Object.hasOwn(inverseCheckFrames, profile)) {
            throw new GeneratorValidationError(generatorId, 'Expected one of the two inverse operation families.');
        }

        const frames = inverseCheckFrames[profile];
        const pair = frames[Math.floor(random() * frames.length)]!;
        const {operation, operands, candidates: [correct, lower, upper]} = random() < 0.5 ? pair[0] : pair[1];
        const useCorrect = random() < 0.5;
        const candidate = useCorrect ? correct : random() < 0.5 ? lower : upper;
        const result = buildArithmeticInverseCheck(operation, [...operands], candidate);
        if (!result) throw new GeneratorValidationError(generatorId, 'Expected an exact inverse calculation.');
        return {data: result};
    }
}
