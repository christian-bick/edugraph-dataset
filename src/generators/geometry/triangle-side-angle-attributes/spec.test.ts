import {Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {generateWithLabels} from '../../../lib/utils.ts';
import {isTriangleSideAngleAttributesProblem} from '../../../types/geometry-classification.ts';
import {TriangleSideAngleAttributesGenerator} from './generator.ts';
import {spec} from './spec.ts';

it('declares invariant triangle mathematics with exact side and angle evidence', () => {
    const labels = [Area.Triangle, Area.ShapeClassification, Scope.ShapeAttributes];
    expect(spec.generalLabels).toEqual(labels);
    const draw = generateWithLabels(new TriangleSideAngleAttributesGenerator(), labels, spec);
    expect(isTriangleSideAngleAttributesProblem(draw?.data)).toBe(true);
});
