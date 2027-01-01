import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import type {FigureAngleGoal, FigureLengthGoal, FigureTriangleSide, MeasurableRightTriangle} from '../../../types/figure-measurement-scene.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import {angleFromSideRatio, geometricReading, ratioSides} from '../../../types/problem-guards/figure-measurement-scene.ts';
import type {FigureMeasurementSceneProblem} from '../../../types/problems.ts';
import type {ExactTriangleSide} from '../../../types/right-triangle-ratio-problems.ts';
import {pick, randomInteger} from '../../ratio/helpers.ts';
import {FigureMeasurementScenesGeneratorSchema, type FigureMeasurementScenesGeneratorConfig} from './spec.ts';

const generatorId = 'figure-measurement-scenes';
const triples = [[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 15, 17], [15, 8, 17],
    [7, 24, 25], [24, 7, 25], [20, 21, 29], [21, 20, 29]] as const;
const exact = (coefficient: number, radicand: ExactTriangleSide['radicand'] = 1): ExactTriangleSide => ({coefficient, radicand});

function fromTriple(): MeasurableRightTriangle {
    const [a, b, c] = pick(triples);
    const factor = randomInteger(1, 4);
    return {sides: {adjacent: exact(a * factor), opposite: exact(b * factor), hypotenuse: exact(c * factor)},
        angleDegrees: Math.atan2(b, a) * 180 / Math.PI};
}

function fromSpecialAngle(): MeasurableRightTriangle {
    const angleDegrees = pick([30, 45, 60] as const);
    const factor = randomInteger(2, 16);
    return {angleDegrees, sides: {
        adjacent: exact(factor, angleDegrees === 30 ? 3 : 1), opposite: exact(factor, angleDegrees === 60 ? 3 : 1),
        hypotenuse: angleDegrees === 45 ? exact(factor, 2) : exact(2 * factor)
    }};
}

function dilated(triangle: MeasurableRightTriangle, scale: number): MeasurableRightTriangle {
    const enlarge = (side: ExactTriangleSide): ExactTriangleSide => exact(side.coefficient * scale, side.radicand);
    const {adjacent, opposite, hypotenuse} = triangle.sides;
    return {angleDegrees: triangle.angleDegrees,
        sides: {adjacent: enlarge(adjacent), opposite: enlarge(opposite), hypotenuse: enlarge(hypotenuse)}};
}

const lengthGoal = (triangle: MeasurableRightTriangle, side: FigureTriangleSide): FigureLengthGoal =>
    ({kind: 'length', side, exact: triangle.sides[side], toolValue: geometricReading(triangle, side)});
const angleGoal = (triangle: MeasurableRightTriangle, degrees = triangle.angleDegrees): FigureAngleGoal =>
    ({kind: 'angle', degrees, toolValue: geometricReading(triangle)});

export class FigureMeasurementScenesGenerator implements ProblemGenerator<FigureMeasurementSceneProblem, FigureMeasurementScenesGeneratorConfig> {
    readonly type: AbstractProblem['type'] = 'measurement';
    readonly schema = FigureMeasurementScenesGeneratorSchema;

    generate(config: FigureMeasurementScenesGeneratorConfig): ProblemStub<FigureMeasurementSceneProblem> {
        validateConfigFields(generatorId, config, ['scene']);
        const scene = config.scene!;
        if (scene.goal !== 'length' && scene.goal !== 'angle') {
            throw new GeneratorValidationError(generatorId, 'Expected one length or angle measurement.');
        }
        const common = {kind: 'figure-measurement-scene', lengthUnit: 'cm'} as const;
        if (scene.method === 'pythagorean') {
            const triangle = fromTriple();
            return {data: {...common, method: scene.method, triangle,
                goal: lengthGoal(triangle, pick(['adjacent', 'opposite', 'hypotenuse'] as const))}};
        }
        if (scene.method === 'similarity') {
            const triangle = scene.goal === 'length' ? fromTriple() : fromSpecialAngle();
            const scale = randomInteger(2, 4);
            const image = dilated(triangle, scale);
            const goal = scene.goal === 'length' ? lengthGoal(image, pick(['opposite', 'hypotenuse'] as const)) : angleGoal(image);
            return {data: {...common, method: scene.method, triangle, image, scale, goal}};
        }
        if (scene.method === 'trigonometry') {
            const {ratio} = scene;
            if (!Object.hasOwn(ratioSides, ratio)) throw new GeneratorValidationError(generatorId, 'Expected sine, cosine or tangent.');
            const triangle = scene.goal === 'length' ? fromSpecialAngle() : fromTriple();
            const goal = scene.goal === 'length' ? lengthGoal(triangle, ratioSides[ratio][0]) : angleGoal(triangle, angleFromSideRatio(triangle, ratio));
            return {data: {...common, method: scene.method, triangle, ratio, goal}};
        }
        throw new GeneratorValidationError(generatorId, 'Expected one known geometric derivation method.');
    }
}
