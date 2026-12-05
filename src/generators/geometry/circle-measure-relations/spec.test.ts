import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {findSchemaFallbackContractIssues} from '../../../lib/utils.ts';
import {CircleMeasureRelationsGenerator} from './generator.ts';
import {CircleMeasureRelationsGeneratorSchema, spec, type CircleMeasureRelationsGeneratorConfig} from './spec.ts';

const generator = new CircleMeasureRelationsGenerator();
const profiles = ['area', 'circumference', 'area-circumference'] as const;

it('separates the generator-owned measure bundles from the view abilities', () => {
    expect(spec.generalLabels).toEqual([Area.Circle, Area.Pi, Area.Equation]);
    const [, profile, permutations] = CircleMeasureRelationsGeneratorSchema.profile;
    expect(permutations.map(labels => profile([...labels]))).toEqual(profiles);
    expect(findSchemaFallbackContractIssues(CircleMeasureRelationsGeneratorSchema)).toEqual([]);
    expect(() => generator.generate({} as CircleMeasureRelationsGeneratorConfig)).toThrow();
    expect(() => generator.generate({profile: 'volume'} as unknown as CircleMeasureRelationsGeneratorConfig)).toThrow();
});
