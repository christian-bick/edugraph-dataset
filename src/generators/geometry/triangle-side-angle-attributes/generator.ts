import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {TriangleSideAngleAttributesProblem} from '../../../types/problems.ts';
import {TriangleSideAngleAttributesGeneratorSchema, type TriangleSideAngleAttributesGeneratorConfig} from './spec.ts';

const triangles = [
    [16, 16, 16],
    [25, 25, 36], [9, 9, 18], [16, 16, 49],
    [16, 25, 36], [9, 16, 25], [9, 16, 36]
] as const;
const permutations = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]] as const;

export class TriangleSideAngleAttributesGenerator implements
    ProblemGenerator<TriangleSideAngleAttributesProblem, TriangleSideAngleAttributesGeneratorConfig> {
    type: AbstractProblem['type'] = 'shape';
    schema = TriangleSideAngleAttributesGeneratorSchema;

    generate(): ProblemStub<TriangleSideAngleAttributesProblem> {
        const sides = triangles[Math.floor(random() * triangles.length)]!;
        const [ab, bc, ca] = permutations[Math.floor(random() * permutations.length)]!;
        const factor = 1 + Math.floor(random() * 2);
        const rotationDegrees = Math.floor(random() * 360);
        return {data: {kind: 'triangle-side-angle-attributes',
            squaredSides: [factor * factor * sides[ab], factor * factor * sides[bc], factor * factor * sides[ca]], rotationDegrees}};
    }
}
