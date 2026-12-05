import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {findSchemaFallbackContractIssues} from '../../../lib/utils.ts';
import {JoinedPrismMeasuresGeneratorSchema, spec} from './spec.ts';

it('selects volumes and exterior areas for both joined-solid families', () => {
    const [, resolve, choices] = JoinedPrismMeasuresGeneratorSchema.profile;
    expect(spec.generalLabels).toEqual([Area.ShapeDecomposition, Area.Addition]);
    expect(choices.map(bundle => resolve([...bundle]))).toEqual(['cube-volume', 'prism-volume', 'cube-surface', 'prism-surface']);
    expect(resolve([Area.VolumeCalculation])).toBeUndefined();
    expect(findSchemaFallbackContractIssues(JoinedPrismMeasuresGeneratorSchema)).toEqual([]);
});
