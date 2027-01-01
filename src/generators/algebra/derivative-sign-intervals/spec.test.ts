import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {findSchemaFallbackContractIssues, generateWithLabels} from '../../../lib/utils.ts';
import {DerivativeSignIntervalsGenerator} from './generator.ts';
import {DerivativeSignIntervalsGeneratorSchema, spec} from './spec.ts';

it('selects the exact mathematical task for each authored Area bundle', () => {
    const source = new DerivativeSignIntervalsGenerator();
    const profiles = [
        [[Area.FirstDerivativeMonotonicityTest, Area.FunctionMonotonicity], 'monotonicity'],
        [[Area.FirstDerivativeExtremumTest, Area.FunctionCriticalPoints, Area.FunctionExtrema], 'local-extrema'],
        [[Area.ClosedIntervalExtremumMethod, Area.FunctionCriticalPoints, Area.FunctionExtrema], 'closed-extrema']
    ] as const;
    expect(findSchemaFallbackContractIssues(DerivativeSignIntervalsGeneratorSchema)).toEqual([]);
    for (const [labels, task] of profiles) expect(generateWithLabels(source, [...labels], spec)?.data.task).toBe(task);
});
