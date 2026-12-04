import * as geometry from '../../types/problem-guards/polygon-geometry.ts';
import {withGeneratorValidation} from '../validated-calculation.ts';

export type {ExactCoordinateVertex} from '../../types/problem-guards/polygon-geometry.ts';
export {isSimpleCoordinatePolygon} from '../../types/problem-guards/polygon-geometry.ts';
export const coordinateOrientation = withGeneratorValidation('coordinate-polygons', geometry.coordinateOrientation);
export const coordinateSegmentsIntersect = withGeneratorValidation('coordinate-polygons', geometry.coordinateSegmentsIntersect);
