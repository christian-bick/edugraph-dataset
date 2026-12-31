import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import type {PlaneCoordinatePair, PlaneGridResizePolygon} from '../../../types/geometry-problems.ts';
import type {ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import {planeGridResizeSize, resizePlaneGridOutline} from '../../../types/problem-guards/plane-grid-resizing.ts';
import type {PlaneGridResizingProblem} from '../../../types/problems.ts';
import {pick, randomInteger} from '../../ratio/helpers.ts';
import {type PlaneGridResizingGeneratorConfig, PlaneGridResizingGeneratorSchema} from './spec.ts';

function drawOutline(): PlaneGridResizePolygon {
    const horizontalDirection = pick([-1, 1] as const);
    const verticalDirection = pick([-1, 1] as const);
    // The compact outline is at most five squares wide and high. Keep its doubled image inside the grid.
    const corner = (direction: -1 | 1) => direction === 1 ? randomInteger(2, 5) : randomInteger(11, 14);
    const [x, y] = [corner(horizontalDirection), corner(verticalDirection)];
    const width = randomInteger(3, 5);
    const height = randomInteger(3, 5);
    const notchX = randomInteger(1, width - 1);
    const notchY = randomInteger(1, height - 1);
    const point = (dx: number, dy: number): PlaneCoordinatePair => [x + horizontalDirection * dx, y + verticalDirection * dy];
    return [point(0, 0), point(width, 0), point(width, notchY), point(notchX, notchY), point(notchX, height), point(0, height)];
}

export class PlaneGridResizingGenerator implements ProblemGenerator<PlaneGridResizingProblem, PlaneGridResizingGeneratorConfig> {
    readonly type = 'shape' as const;
    readonly schema = PlaneGridResizingGeneratorSchema;

    generate(config: PlaneGridResizingGeneratorConfig): ProblemStub<PlaneGridResizingProblem> {
        validateConfigFields('plane-grid-resizing', config, ['factor']);
        const {factor} = config;
        if (factor !== 2 && factor !== 0.5) {
            throw new GeneratorValidationError('plane-grid-resizing', 'Expected a doubling or halving factor.');
        }
        const compact = drawOutline();
        const anchor = compact[0];
        const enlarged = resizePlaneGridOutline(compact, anchor, 2);
        const [source, image] = factor === 2 ? [compact, enlarged] : [enlarged, compact];
        return {data: {kind: 'plane-grid-resizing', gridSize: planeGridResizeSize, source, anchor, factor, image}};
    }
}
