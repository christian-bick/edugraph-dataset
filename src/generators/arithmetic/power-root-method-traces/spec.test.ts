import {Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {findSchemaFallbackContractIssues, generateWithLabels} from '../../../lib/utils.ts';
import {PowerRootMethodTracesGenerator} from './generator.ts';
import {PowerRootMethodTracesGeneratorSchema, spec} from './spec.ts';

it('resolves both exact mathematical variants for the same iteration capability', () => {
    expect(spec.generalLabels).toEqual([Area.Iteration, Scope.Base10, Scope.NumbersWithoutNegatives]);
    expect(findSchemaFallbackContractIssues(PowerRootMethodTracesGeneratorSchema)).toEqual([]);
    const generator = new PowerRootMethodTracesGenerator();
    const power = generateWithLabels(generator, [Area.Exponentiation, Scope.PositiveExponent, Scope.IntegerExponent], spec);
    const root = generateWithLabels(generator, [Area.Root, Area.NumericApproximation, Scope.IrrationalNumbers], spec);
    expect(power?.data.operation).toBe('power');
    expect(root?.data.operation).toBe('root');
});
