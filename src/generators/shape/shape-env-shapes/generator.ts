import {AbstractProblem, ProblemGenerator, ProblemStub} from "../../../types/ml-engine.ts";
import {ShapeEnvShapesProblem} from "../../../types/problems.ts";
import {ShapeEnvShapesGeneratorConfig, ShapeEnvShapesGeneratorSchema} from "./spec.ts";
import {Area} from "edugraph-ts";
import {validateConfigFields} from "../../../lib/errors.ts";

const environmentShapes = new Map<string, ShapeEnvShapesProblem>([
    [Area.Circle, {target: 'clock', answer: 'circle'}],
    [Area.Square, {target: 'window', answer: 'square'}],
    [Area.Rectangle, {target: 'table', answer: 'rectangle'}],
    [Area.Triangle, {target: 'pennant', answer: 'triangle'}],
    [Area.Hexagon, {target: 'honeycomb cell', answer: 'hexagon'}],
    [Area.Cube, {target: 'wooden block', answer: 'cube'}],
    [Area.Sphere, {target: 'rubber ball', answer: 'sphere'}],
    [Area.Cone, {target: 'party hat', answer: 'cone'}],
    [Area.Cylinder, {target: 'food can', answer: 'cylinder'}]
]);

export class ShapeEnvShapesGenerator implements ProblemGenerator<ShapeEnvShapesProblem, ShapeEnvShapesGeneratorConfig> {
    type: AbstractProblem['type'] = 'shape';
    schema = ShapeEnvShapesGeneratorSchema;

    generate(config: ShapeEnvShapesGeneratorConfig): ProblemStub<ShapeEnvShapesProblem> | null {
        validateConfigFields('shape-env-shapes', config, ['classify']);
        const shape = environmentShapes.get(config.classify!);
        return shape ? {data: {...shape}} : null;
    }
}
