import {Ability, Area} from 'edugraph-ts';
import {describe, expect, it} from 'vitest';
import {extractSchemaLabels, generateWithLabels} from '../../../lib/utils.ts';
import {SolidPlaneSectionsGenerator} from './generator.ts';
import {SolidPlaneSectionsGeneratorSchema, spec} from './spec.ts';

describe('solid plane section labels', () => {
    it('owns only the geometric claims approved for Grade 7', () => {
        expect(spec.generalLabels).toEqual([Area.Plane, Area.IntersectionRelation]);
        expect(extractSchemaLabels(SolidPlaneSectionsGeneratorSchema)).toEqual([Area.RectangularPrism, Area.Pyramid, Area.Rectangle]);
    });

    it.each([
        [[Area.RectangularPrism], 'rectangular-prism'],
        [[Area.Pyramid, Area.Rectangle], 'rectangular-pyramid']
    ] as const)('resolves %j to its selected solid', (labels, solid) => {
        const problem = generateWithLabels(new SolidPlaneSectionsGenerator(), [
            ...spec.generalLabels, ...labels, Ability.SpatialInterpretation
        ]);
        expect(problem?.data.solid).toBe(solid);
        expect(problem?.labels).toEqual(labels);
    });
});
