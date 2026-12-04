import * as geometry from '../../types/problem-guards/polygon-area-geometry.ts';
import {withAlgebraValidation} from '../algebra/algebra-validation.ts';

export type {PolygonAreaCellBoundary} from '../../types/problem-guards/polygon-area-geometry.ts';
export {isPolygonAreaSegmentLength, isExactTrianglePartition, isPolygonAreaIsometry} from '../../types/problem-guards/polygon-area-geometry.ts';

const generatorId = 'polygon-area-dissection';
export const exactPolygonArea = withAlgebraValidation(generatorId, geometry.exactPolygonArea);
export const polygonAreaSquaredDistance = withAlgebraValidation(generatorId, geometry.polygonAreaSquaredDistance);
export const projectPolygonAreaHeight = withAlgebraValidation(generatorId, geometry.projectPolygonAreaHeight);
export const buildPolygonAreaShapeFacts = withAlgebraValidation(generatorId, geometry.buildPolygonAreaShapeFacts);
export const buildPolygonAreaCuts = withAlgebraValidation(generatorId, geometry.buildPolygonAreaCuts);
export const transformPolygonAreaPoint = withAlgebraValidation(generatorId, geometry.transformPolygonAreaPoint);
