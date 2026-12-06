import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {findSchemaFallbackContractIssues} from '../../../lib/utils.ts';
import {ScaleDrawingFiguresGeneratorSchema, spec} from './spec.ts';

it('keeps scale length and area calculations in one payload contract', () => {
    const [labels, resolve, alternatives] = ScaleDrawingFiguresGeneratorSchema.profile;
    expect(spec.generalLabels).toEqual([Area.SimilarityRelation, Area.ProportionalScaling]);
    expect(labels).toEqual([Area.LengthCalculation, Area.AreaCalculation]);
    expect(alternatives.map(bundle => resolve([...bundle]))).toEqual(['length', 'area']);
    expect(() => resolve([Area.LengthCalculation, Area.AreaCalculation])).toThrow('Unsupported exact label combination');
    expect(findSchemaFallbackContractIssues(ScaleDrawingFiguresGeneratorSchema)).toEqual([]);
});
