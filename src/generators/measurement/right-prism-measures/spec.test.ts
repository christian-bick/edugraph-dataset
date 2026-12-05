import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {findSchemaFallbackContractIssues} from '../../../lib/utils.ts';
import {RightPrismMeasuresGeneratorSchema, spec} from './spec.ts';

it('owns the exact nonrectangular volume and trapezoid exterior measure profiles', () => {
    const [, resolve, choices] = RightPrismMeasuresGeneratorSchema.profile;
    expect(spec.generalLabels).toEqual([Area.Prism]);
    expect(choices.map(bundle => resolve([...bundle]))).toEqual(['triangle-volume', 'trapezoid-volume', 'trapezoid-surface']);
    expect(resolve([Area.VolumeCalculation, Area.Triangle])).toBeUndefined();
    expect(findSchemaFallbackContractIssues(RightPrismMeasuresGeneratorSchema)).toEqual([]);
});
