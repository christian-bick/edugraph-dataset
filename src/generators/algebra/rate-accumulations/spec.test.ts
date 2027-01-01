import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {findSchemaFallbackContractIssues, generateWithLabels} from '../../../lib/utils.ts';
import {RateAccumulationsGenerator} from './generator.ts';
import {RateAccumulationsGeneratorSchema, spec} from './spec.ts';

it('selects a stock, interpretation or geometric theorem study from the actual mathematical request', () => {
    const generator = new RateAccumulationsGenerator();
    expect(findSchemaFallbackContractIssues(RateAccumulationsGeneratorSchema)).toEqual([]);
    expect(generateWithLabels(generator, [Area.AccumulationFunction, Area.DefiniteIntegral], spec)?.data.task).toBe('stock');
    expect(generateWithLabels(generator, [Area.DefiniteIntegral], spec)?.data.task).toBe('meaning');
    expect(generateWithLabels(generator, [Area.AccumulationFunction, Area.FunctionLocalLimitBehavior, Area.FundamentalTheoremOfCalculus],
        spec)?.data.task).toBe('theorem');
});
