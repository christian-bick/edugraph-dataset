import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {FunctionCorrespondencesProblem} from '../../../types/problems.ts';
import {graphStudy, setStudy} from '../../../types/function-correspondence-studies.ts';
import {FunctionCorrespondencesGeneratorSchema, type FunctionCorrespondencesGeneratorConfig} from './spec.ts';

const generatorId = 'function-correspondences';
const randomInt = (min: number, max: number) => min + Math.floor(random() * (max - min + 1));

export class FunctionCorrespondencesGenerator implements ProblemGenerator<FunctionCorrespondencesProblem, FunctionCorrespondencesGeneratorConfig> {
    type: AbstractProblem['type'] = 'arithmetic';
    schema = FunctionCorrespondencesGeneratorSchema;

    generate(config: FunctionCorrespondencesGeneratorConfig): ProblemStub<FunctionCorrespondencesProblem> {
        validateConfigFields(generatorId, config, ['correspondence']);
        const {correspondence} = config;
        if (!correspondence || !['classify', 'coordinates', 'domain-range', 'set-classification', 'graph-equation'].includes(correspondence)) {
            throw new GeneratorValidationError(generatorId, 'Choose a supported correspondence.');
        }
        const start = randomInt(-4, 2);
        const inputs = [start, start + 1, start + 2, start + 3];
        const offset = randomInt(-3, 5);
        const equationGraph = correspondence === 'graph-equation' ? graphStudy(randomInt(0,1) ? 'finite' : 'closed-interval',
            start, [-2,-1,1,2][randomInt(0,3)]!, offset) : undefined;
        // A graph's finite table samples the same rule; classification examples deliberately repeat outputs.
        const outputs = equationGraph ? inputs.map(x => equationGraph.slope*x + equationGraph.intercept)
            : [offset, offset, offset + randomInt(1, 4), offset - randomInt(1, 4)];
        if (!equationGraph) for (let index = outputs.length - 1; index > 0; index--) {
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
        const data: FunctionCorrespondencesProblem = {
            kind: 'function-correspondences',
            valid: {inputs, pairs, missingInput: null, conflictingInput: null},
            alternatives: [
                {inputs, pairs: pairs.filter(pair => pair.x !== missingInput), missingInput, conflictingInput: null},
                {inputs, pairs: [...pairs, conflictingPair], missingInput: null, conflictingInput}
            ],
            membership: {present, absent: {x: distractor.x, y: distractor.y + displacement}}
        };
        if (correspondence === 'set-classification') {
            const names = ['numbers','shape-colors','people-activities'] as const;
            return {data: {...data, setStudy: setStudy(data, names[randomInt(0, names.length - 1)]!)}};
        }
        if (equationGraph) return {data: {...data, equationGraph}};
        return {data};
    }
}

export default new FunctionCorrespondencesGenerator();
