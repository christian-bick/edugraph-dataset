import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {generateWithLabels} from '../../../lib/utils.ts';
import {GeometricSceneFeaturesGenerator} from './generator.ts';

const profiles = [
    [Area.Point, 'point'], [Area.Line, 'line'], [Area.LineSegment, 'line-segment'], [Area.Angle, 'angle'],
    [Area.Plane, 'plane'], [Area.RectangularPrism, 'prism'], [Area.RightCircularCylinder, 'cylinder'], [Area.ParallelismRelation, 'parallel'],
    [Area.PerpendicularityRelation, 'perpendicular'], [Area.IntersectionRelation, 'intersection']
] as const;

it.each(profiles)('selects only the requested %s generator label', (area, profile) => {
    const sample = generateWithLabels(new GeometricSceneFeaturesGenerator(), [Area.GeometricIdealization, area]);
    expect(sample?.labels).toEqual([area]);
    expect(sample?.data.scene === 'street' ? sample.data.relation : sample?.data.feature).toBe(profile);
});
