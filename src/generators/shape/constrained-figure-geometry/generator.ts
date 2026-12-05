import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {ConstrainedDrawingPoint, ConstrainedFigureDrawingProblem} from '../../../types/problems.ts';
import {ConstrainedFigureGeometryGeneratorSchema, type ConstrainedFigureGeometryGeneratorConfig} from './spec.ts';

const point = (id: string, x: number, y: number): ConstrainedDrawingPoint => ({id, x, y});
const uniformInteger = (minimum: number, maximum: number) => minimum + Math.floor(random() * (maximum - minimum + 1));
const identity = {kind: 'constrained-figure', profile: 'drawing', unit: 'centimeters'} as const;

export function constructTriangle(base: number, height: number): ConstrainedFigureDrawingProblem {
    return {...identity, form: 'triangle', givens: {base, height, includedAngle: 90},
        frame: {vertices: [point('A', 0, 0), point('B', base, 0), point('C', 0, height)]}};
}

export function constructTrapezoid(bottom: number, top: number, height: number): ConstrainedFigureDrawingProblem {
    return {...identity, form: 'right-trapezoid', givens: {bottom, top, height, parallel: true, adjacentAngle: 90},
        frame: {vertices: [point('A', 0, 0), point('B', bottom, 0), point('C', top, height), point('D', 0, height)]}};
}

export function constructCircle(radius: number): ConstrainedFigureDrawingProblem {
    return {...identity, form: 'circle', givens: {radius},
        frame: {center: point('O', 0, 0), radiusPoint: point('P', radius, 0)}};
}

const generatorId = 'constrained-figure-geometry';
export class ConstrainedFigureGeometryGenerator implements ProblemGenerator<ConstrainedFigureDrawingProblem, ConstrainedFigureGeometryGeneratorConfig> {
    type: AbstractProblem['type'] = 'shape';
    schema = ConstrainedFigureGeometryGeneratorSchema;

    generate(config: ConstrainedFigureGeometryGeneratorConfig): ProblemStub<ConstrainedFigureDrawingProblem> {
        validateConfigFields(generatorId, config, ['form']);
        switch (config.form) {
            case 'triangle':
                return {data: constructTriangle(uniformInteger(4, 9), uniformInteger(3, 7))};
            case 'right-trapezoid': {
                const bottom = uniformInteger(6, 10);
                return {data: constructTrapezoid(bottom, uniformInteger(2, bottom - 2), uniformInteger(3, 7))};
            }
            case 'circle':
                return {data: constructCircle(uniformInteger(2, 12))};
            default:
                throw new GeneratorValidationError(generatorId, 'Choose a triangle, right trapezoid or circle construction.');
        }
    }
}

export default new ConstrainedFigureGeometryGenerator();
