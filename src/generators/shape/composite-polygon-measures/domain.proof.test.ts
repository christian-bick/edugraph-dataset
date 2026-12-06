import {expect, it} from 'vitest';
import {isCompositePolygonMeasuresProblem} from '../../../types/problem-guards/composite-polygon-measures.ts';
import {exactPolygonArea} from '../../../types/problem-guards/polygon-area-geometry.ts';
import {buildCompositePolygonMeasures, compositeContexts, compositeFrames, compositeScales} from './domain.ts';

it('proves non-overlapping measured pieces and exact sums throughout the bounded domain', () => {
    for (const frame of compositeFrames) {
        for (const scale of compositeScales) {
            for (const context of compositeContexts) {
                const data = buildCompositePolygonMeasures(frame, scale, context);
                expect(isCompositePolygonMeasuresProblem(data)).toBe(true);
                expect(data.pentagon.boundary).toHaveLength(5);
                expect(data.extension.boundary).toHaveLength(4);
                expect(data.boundary).toHaveLength(9);
                const outline = data.boundary.map(id => data.points.find(point => point.id === id)!);
                expect(data.totalArea.result).toEqual(exactPolygonArea(outline));
                const [base, wall, roof, , width, , height] = frame;
                const amount = data.totalArea.result;
                expect(BigInt(amount.numerator) * 8n).toBe(BigInt(amount.denominator) * BigInt(scale ** 2)
                    * BigInt(2 * base * wall + base * roof + 2 * width * height));
                expect(data.context.dimensionThroughText).toBe('extensionHeight');
                expect(data.units.area).toBe(context === 'garden-bed' ? 'square-meters' : 'square-centimeters');
            }
        }
    }
});

it('rejects a shifted seam, omitted vertex, wrong perpendicular measure, mislabeled units and arithmetic inconsistent with the pieces', () => {
    const data = buildCompositePolygonMeasures(compositeFrames[0], compositeScales[0], 'garden-bed');
    expect(isCompositePolygonMeasuresProblem({...data, contact: data.dimensions.extensionWidth.segment})).toBe(false);
    expect(isCompositePolygonMeasuresProblem({...data, boundary: data.boundary.filter(id => id !== 'join-high')})).toBe(false);
    expect(isCompositePolygonMeasuresProblem({...data, pentagon: {...data.pentagon, roofArea: data.pentagon.doubledRoofArea}})).toBe(false);
    expect(isCompositePolygonMeasuresProblem({...data, units: {length: 'meters', area: 'square-centimeters'}})).toBe(false);
    const dimensions = {...data.dimensions, extensionHeight: {...data.dimensions.extensionHeight, value: {numerator: 7, denominator: 1}}};
    expect(isCompositePolygonMeasuresProblem({...data, dimensions})).toBe(false);
    const slanted = data.points.map(point => point.id === 'roof-foot' ? {...point, x: {numerator: 1, denominator: 1}} : point);
    expect(isCompositePolygonMeasuresProblem({...data, points: slanted})).toBe(false);
});
