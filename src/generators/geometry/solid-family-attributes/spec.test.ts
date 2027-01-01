import {Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {findSchemaFallbackContractIssues, generateWithLabels} from '../../../lib/utils.ts';
import {SolidFamilyAttributesGenerator} from './generator.ts';
import {solidFamilies, SolidFamilyAttributesGeneratorSchema, spec} from './spec.ts';

it('selects each authored solid family independently', () => {
    expect(spec.generalLabels).toEqual([Area.ShapeClassification, Scope.ShapeAttributes, Scope.ThreeDimensional]);
    expect(findSchemaFallbackContractIssues(SolidFamilyAttributesGeneratorSchema)).toEqual([]);
    for (const [[area], family] of solidFamilies) {
        const draw = generateWithLabels(new SolidFamilyAttributesGenerator(), [area], spec);
        expect(draw?.labels).toContain(area);
        expect(draw?.data.solids.filter(shape => shape.family === family)).toHaveLength(2);
    }
});
