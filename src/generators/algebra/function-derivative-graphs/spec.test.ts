import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {findSchemaFallbackContractIssues, generateWithLabels} from '../../../lib/utils.ts';
import {FunctionDerivativeGraphsGenerator} from './generator.ts';
import {FunctionDerivativeGraphsGeneratorSchema, spec} from './spec.ts';

it('selects the exact forward and inverse graph requirements', () => {
    const source = new FunctionDerivativeGraphsGenerator();
    expect(findSchemaFallbackContractIssues(FunctionDerivativeGraphsGeneratorSchema)).toEqual([]);
    expect(generateWithLabels(source, [Area.DerivativeFunction, Area.FunctionSlope], spec)?.data.task).toBe('derivative');
    expect(generateWithLabels(source, [Area.DerivativeFunction, Area.Antidifferentiation], spec)?.data.task).toBe('primitive');
});
