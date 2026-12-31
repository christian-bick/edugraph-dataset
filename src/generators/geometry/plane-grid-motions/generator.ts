import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {PlaneCoordinatePair, PlaneGridMotionPolygon} from '../../../types/geometry-problems.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import {planeGridMotions} from '../../../types/problem-guards/plane-grid-motion.ts';
import {buildPlaneGridMotion} from './domain.ts';
import type {PlaneGridMotionProblem} from '../../../types/problems.ts';
import {type PlaneGridMotionsGeneratorConfig, PlaneGridMotionsGeneratorSchema, spec} from './spec.ts';

function draw(min: number, max: number): number {
    return min + Math.floor(random() * (max - min + 1));
}

function mapOrientation([x, y]: PlaneCoordinatePair, size: number, flipX: boolean, flipY: boolean,
    transpose: boolean): PlaneCoordinatePair {
    const orientedX = flipX ? size - x : x;
    const orientedY = flipY ? size - y : y;
    return transpose ? [orientedY, orientedX] : [orientedX, orientedY];
}

export class PlaneGridMotionsGenerator implements ProblemGenerator<PlaneGridMotionProblem, PlaneGridMotionsGeneratorConfig> {
    readonly type: AbstractProblem['type'] = 'shape';
    readonly schema = PlaneGridMotionsGeneratorSchema;
    readonly spec = spec;

    generate(config: PlaneGridMotionsGeneratorConfig): ProblemStub<PlaneGridMotionProblem> {
        validateConfigFields('plane-grid-motions', config, ['motion']);
        const motion = config.motion!;
        if (!planeGridMotions.includes(motion)) throw new GeneratorValidationError('plane-grid-motions', 'Expected a supported rigid motion.');

        const gridSize = 16;
        const axis = draw(7, 8);
        const width = draw(4, 5);
        const height = draw(3, width - 1);
        const left = draw(1, axis - width - 1);
        const bottom = draw(5, 8);
        const footHeight = draw(1, 2);
        const uprightWidth = draw(1, 2);
        const flipX = random() < 0.5;
        const flipY = random() < 0.5;
        const transpose = random() < 0.5;
        const orient = (x: number, y: number) => mapOrientation([x, y], gridSize, flipX, flipY, transpose);
        const source: PlaneGridMotionPolygon = [
            orient(left, bottom), orient(left + width, bottom), orient(left + width, bottom + footHeight),
            orient(left + uprightWidth, bottom + footHeight), orient(left + uprightWidth, bottom + height),
            orient(left, bottom + height)
        ];
        const motionParity = Number(flipX) + Number(flipY) + Number(transpose);
        const slideDistance = (2 * axis - 2 * left - width) * (flipX ? -1 : 1);
        const data = buildPlaneGridMotion({
            kind: 'plane-grid-motion', gridSize, motion, source,
            reflection: {axis: transpose ? 'horizontal' : 'vertical', coordinate: flipX ? gridSize - axis : axis},
            rotation: {center: orient(axis, bottom - 1), quarterTurns: motionParity % 2 === 0 ? 3 : 1},
            translation: {offset: transpose ? [0, slideDistance] : [slideDistance, 0]}
        });
        if (!data) throw new GeneratorValidationError('plane-grid-motions', 'Expected three distinct rigid images on a common lattice.');
        return {data};
    }
}
