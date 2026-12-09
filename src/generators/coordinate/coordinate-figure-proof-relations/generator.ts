import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {CoordinateFigureProofProblem} from '../../../types/problems.ts';
import type {PlaneCoordinatePair as Pair} from '../../../types/geometry-problems.ts';
import {pick} from '../../ratio/helpers.ts';
import {add, scale, quarterTurn, dot, samplePoint, sampleDirection} from '../proof-coordinate-arithmetic.ts';
import {
    CoordinateFigureProofRelationsGeneratorSchema,
    type CoordinateFigureProofRelationsGeneratorConfig as Config
} from './spec.ts';

const generatorId = 'coordinate-figure-proof-relations';

export class CoordinateFigureProofRelationsGenerator implements ProblemGenerator<CoordinateFigureProofProblem, Config> {
    type: AbstractProblem['type'] = 'shape';
    schema = CoordinateFigureProofRelationsGeneratorSchema;
    generate(config: Config): ProblemStub<CoordinateFigureProofProblem> {
        validateConfigFields(generatorId, config, ['figure']);
        const origin = samplePoint();
        switch (config.figure) {
            case 'rectangle': {
                const u = sampleDirection(),
                    v = add(scale(quarterTurn(u), pick([1, 2, 3])), scale(u, pick([0, 0, -1, 1])));
                const ac = add(u, v),
                    bd = add(v, scale(u, -1));
                const squares: Pair = [dot(ac, ac), dot(bd, bd)];
                return {
                    data: {
                        kind: 'rectangle',
                        vertices: [origin, add(origin, u), add(origin, ac), add(origin, v)],
                        sideVectors: [u, v],
                        diagonals: [ac, bd],
                        diagonalSquares: squares,
                        isRectangle: squares[0] === squares[1]
                    }
                };
            }
            case 'circle': {
                const [a, b, r] = pick([
                    [3, 4, 5],
                    [4, 3, 5],
                    [5, 12, 13],
                    [8, 6, 10]
                ] as const);
                const offset = pick([0, 0, -1, 1]),
                    displacement: Pair = [pick([-1, 1]) * (a + offset), pick([-1, 1]) * b];
                const value = dot(displacement, displacement);
                return {
                    data: {
                        kind: 'circle',
                        center: origin,
                        radius: r,
                        point: add(origin, displacement),
                        displacement,
                        distanceSquared: value,
                        radiusSquared: r * r,
                        onCircle: value === r * r
                    }
                };
            }
            case 'parallelogram':
                return {
                    data: {
                        kind: 'parallelogram',
                        origin,
                        sideSymbols: pick([
                            ['a', 'b', 'c', 'd'],
                            ['p', 'q', 'r', 's'],
                            ['u', 'v', 'w', 'z']
                        ] as const),
                        doubleMidpointOrigin: scale(origin, 2)
                    }
                };
            default:
                throw new GeneratorValidationError(generatorId, 'Choose a coordinate figure.');
        }
    }
}
export default new CoordinateFigureProofRelationsGenerator();
