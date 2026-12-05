import type {CompositePolygonDimension, CompositePolygonMeasuresProblem, PolygonAreaPoint} from '../../../types/problems.ts';
import {affineCoefficientArithmetic} from '../../algebra/algebra-affine-helpers.ts';
import {makeSignedRational} from '../../number/signed-rational-helpers.ts';

type Dimensions = readonly [base: number, wall: number, rise: number, apex: number, extension: number, lower: number, height: number];

export const compositeFrames = [
    [4, 4, 3, 2, 2, 1, 2], [5, 5, 3, 3, 3, 2, 1], [6, 4, 2, 4, 2, 1, 2],
    [5, 6, 2, 2, 4, 2, 3], [7, 5, 3, 3, 3, 1, 3], [6, 6, 3, 4, 3, 1, 4]
] as const satisfies readonly Dimensions[];
export const compositeScales = [2, 3, 4] as const;
export const compositeContexts = ['garden-bed', 'fabric-panel'] as const;

export function buildCompositePolygonMeasures([base, wall, rise, apex, width, lower, height]: Dimensions,
    scale: number, kind: typeof compositeContexts[number]): CompositePolygonMeasuresProblem {
    const scalar = (units: number) => makeSignedRational(scale * units, 2);
    const point = (id: string, x: number, y: number): PolygonAreaPoint => ({id, x: scalar(x), y: scalar(y)});
    const measured = (fromId: string, toId: string, units: number): CompositePolygonDimension => ({segment: {fromId, toId}, value: scalar(units)});
    const points = [point('base-left', 0, 0), point('base-right', base, 0), point('wall-right', base, wall),
        point('roof-peak', apex, wall + rise), point('wall-left', 0, wall), point('roof-foot', apex, wall),
        point('join-low', base, lower), point('extension-low', base + width, lower),
        point('extension-high', base + width, lower + height), point('join-high', base, lower + height)];
    const rectangleArea = affineCoefficientArithmetic('multiplication', scalar(base), scalar(wall));
    const doubledRoofArea = affineCoefficientArithmetic('multiplication', scalar(base), scalar(rise));
    const roofArea = affineCoefficientArithmetic('division', doubledRoofArea.result, makeSignedRational(2, 1));
    const mainArea = affineCoefficientArithmetic('addition', rectangleArea.result, roofArea.result);
    const extensionArea = affineCoefficientArithmetic('multiplication', scalar(width), scalar(height));
    return {
        kind: 'composite-polygon-measures', points,
        boundary: ['base-left', 'base-right', 'join-low', 'extension-low', 'extension-high', 'join-high', 'wall-right', 'roof-peak', 'wall-left'],
        contact: {fromId: 'join-low', toId: 'join-high'},
        units: kind === 'garden-bed' ? {length: 'meters', area: 'square-meters'} : {length: 'centimeters', area: 'square-centimeters'},
        context: {kind, dimensionThroughText: 'extensionHeight'},
        dimensions: {
            pentagonBase: measured('base-left', 'base-right', base), wallHeight: measured('base-left', 'wall-left', wall),
            roofRise: measured('roof-foot', 'roof-peak', rise), extensionWidth: measured('join-low', 'extension-low', width),
            extensionHeight: measured('extension-low', 'extension-high', height)
        },
        pentagon: {boundary: ['base-left', 'base-right', 'wall-right', 'roof-peak', 'wall-left'], rectangleArea, doubledRoofArea,
            roofArea, area: mainArea},
        extension: {boundary: ['join-low', 'extension-low', 'extension-high', 'join-high'], area: extensionArea},
        totalArea: affineCoefficientArithmetic('addition', mainArea.result, extensionArea.result)
    };
}
