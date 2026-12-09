import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {EuclideanTriangle} from '../../../types/euclidean-proof-problems.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import {triangleMotionObligation} from '../../../types/problem-guards/triangle-motion-proof.ts';
import type {TriangleMotionProofProblem} from '../../../types/problems.ts';
import {TriangleCongruenceMotionRelationsGeneratorSchema, type TriangleCongruenceMotionRelationsGeneratorConfig as Config} from './spec.ts';

const id = 'triangle-congruence-motion-relations';
const draw = (count: number) => Math.floor(random() * count);

export class TriangleCongruenceMotionRelationsGenerator implements ProblemGenerator<TriangleMotionProofProblem, Config> {
    readonly type: AbstractProblem['type'] = 'shape';
    readonly schema = TriangleCongruenceMotionRelationsGeneratorSchema;

    generate(config: Config): ProblemStub<TriangleMotionProofProblem> {
        validateConfigFields(id, config, ['criterion']);
        const {criterion} = config;
        if (!criterion || !['correspondence', 'asa', 'sas', 'sss'].includes(criterion)) throw new GeneratorValidationError(id, 'Unknown triangle-congruence criterion.');
        const names = ['ABCDEF', 'JKLMNP', 'RSTXYZ', 'PQRMNS'][draw(4)]!;
        const source: EuclideanTriangle = [{name: names[0]!, x: 0, y: 0}, {name: names[1]!, x: 5 + draw(4), y: 0},
            {name: names[2]!, x: draw(8) - 1, y: 3 + draw(4)}];
        const orientation = draw(2) ? 1 : -1;
        const turn = draw(2) ? 1 : -1;
        const image = (index: number) => {
            const {x, y} = source[index]!;
            return {name: names[index + 3]!, x: 12 - turn * orientation * y, y: 4 + turn * x};
        };
        return {data: {kind: 'triangle-motion-proof', criterion, triangles: [source, [image(0), image(1), image(2)]],
            ...triangleMotionObligation(criterion)}};
    }
}
