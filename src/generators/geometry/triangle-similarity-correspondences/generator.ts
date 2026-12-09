import {validateConfigFields} from '../../../lib/errors.ts';
import type {PlaneCoordinatePair as Point} from '../../../types/geometry-problems.ts';
import type {ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {TriangleSimilarityCorrespondenceProblem} from '../../../types/problems.ts';
import {pick} from '../../ratio/helpers.ts';
import {transformPoint} from '../plane-motion-math.ts';
import {
    TriangleSimilarityCorrespondencesGeneratorSchema,
    type TriangleSimilarityCorrespondencesGeneratorConfig as Config
} from './spec.ts';

const generatorId = 'triangle-similarity-correspondences';

type Triangle = TriangleSimilarityCorrespondenceProblem['source'];
const shapes: readonly Triangle[] = [
    [
        [0, 0],
        [4, 0],
        [0, 3]
    ],
    [
        [-3, 0],
        [3, 0],
        [0, 4]
    ],
    [
        [0, 0],
        [14, 0],
        [5, 12]
    ]
];
function mapTriangle([a, b, c]: Triangle, map: (p: Point) => Point): Triangle {
    return [map(a), map(b), map(c)];
}
const distance = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1]);

export class TriangleSimilarityCorrespondencesGenerator
    implements ProblemGenerator<TriangleSimilarityCorrespondenceProblem, Config>
{
    type = 'shape' as const;
    schema = TriangleSimilarityCorrespondencesGeneratorSchema;
    generate(config: Config): ProblemStub<TriangleSimilarityCorrespondenceProblem> {
        validateConfigFields(generatorId, config, []);
        const offset = pick([
            [-5, -4],
            [-3, 1],
            [1, -3],
            [2, 2]
        ] as const);
        const source = mapTriangle(pick(shapes), p => transformPoint(p, {kind: 'translation', offset}));
        const scale = pick([0.5, 2] as const);
        const rigidMotion = pick([
            {kind: 'translation', offset: [3, -2]},
            {kind: 'translation', offset: [-4, 2]},
            {kind: 'rotation', quarterTurns: 1},
            {kind: 'rotation', quarterTurns: 3},
            {kind: 'reflection', axis: 'y=x'},
            {kind: 'reflection', axis: 'y'}
        ] as const);
        const image = mapTriangle(source, p => transformPoint(transformPoint(p, {kind: 'dilation', scale}), rigidMotion));
        const imageNames = pick([
            ['J', 'K', 'L'],
            ['K', 'L', 'J'],
            ['L', 'J', 'K'],
            ['J', 'L', 'K'],
            ['K', 'J', 'L'],
            ['L', 'K', 'J']
        ] as const);
        const [a, b, c] = source;
        return {
            data: {
                kind: 'triangle-similarity-correspondences',
                source,
                image,
                imageNames,
                scale,
                rigidMotion,
                sideLengths: [distance(a, b), distance(b, c), distance(c, a)]
            }
        };
    }
}
export default new TriangleSimilarityCorrespondencesGenerator();
