import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {FunctionCorrespondencesProblem} from '../../../types/problems.ts';
import {FunctionCorrespondencesGeneratorSchema, type FunctionCorrespondencesGeneratorConfig} from './spec.ts';

const generatorId = 'function-correspondences';
const randomInt = (min: number, max: number) => min + Math.floor(random() * (max - min + 1));

export class FunctionCorrespondencesGenerator implements ProblemGenerator<FunctionCorrespondencesProblem, FunctionCorrespondencesGeneratorConfig> {
    type: AbstractProblem['type'] = 'arithmetic';
    schema = FunctionCorrespondencesGeneratorSchema;

    generate(config: FunctionCorrespondencesGeneratorConfig): ProblemStub<FunctionCorrespondencesProblem> {
        validateConfigFields(generatorId, config, ['correspondence']);
        const {correspondence} = config;
        if (!correspondence || !['classify', 'coordinates', 'domain-range'].includes(correspondence)) {
            throw new GeneratorValidationError(generatorId, 'Choose a supported correspondence.');
        }
        const start = randomInt(-4, 2);
        const inputs = [start, start + 1, start + 2, start + 3];
        const offset = randomInt(-3, 5);
        // Every draw has repeated outputs, but their values and positions vary.
        const outputs = [offset, offset, offset + randomInt(1, 4), offset - randomInt(1, 4)];
        for (let index = outputs.length - 1; index > 0; index--) {
            const other = randomInt(0, index);
            [outputs[index], outputs[other]] = [outputs[other]!, outputs[index]!];
        }
        const pairs = inputs.map((x, index) => ({x, y: outputs[index]!}));
        const missingInput = inputs[randomInt(0, inputs.length - 1)]!;
        const conflictingInput = inputs[randomInt(0, inputs.length - 1)]!;
        const conflictingPair = {x: conflictingInput, y: Math.max(...outputs) + randomInt(1, 3)};
        const present = pairs[randomInt(0, pairs.length - 1)]!;
        const distractor = pairs[randomInt(0, pairs.length - 1)]!;
        const displacement = randomInt(1, 3) * (randomInt(0, 1) === 0 ? -1 : 1);
        return {data: {
            kind: 'function-correspondences',
            valid: {inputs, pairs, missingInput: null, conflictingInput: null},
            alternatives: [
                {inputs, pairs: pairs.filter(pair => pair.x !== missingInput), missingInput, conflictingInput: null},
                {inputs, pairs: [...pairs, conflictingPair], missingInput: null, conflictingInput}
            ],
            membership: {present, absent: {x: distractor.x, y: distractor.y + displacement}}
        }};
    }
}

export default new FunctionCorrespondencesGenerator();
