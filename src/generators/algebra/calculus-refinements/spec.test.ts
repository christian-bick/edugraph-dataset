import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {findSchemaFallbackContractIssues, generateWithLabels} from '../../../lib/utils.ts';
import {CalculusRefinementsGenerator} from './generator.ts';
import {CalculusRefinementsGeneratorSchema, spec} from './spec.ts';

it('selects the exact two authored calculus capabilities', () => {
    const generator = new CalculusRefinementsGenerator();
    expect(findSchemaFallbackContractIssues(CalculusRefinementsGeneratorSchema)).toEqual([]);
    expect(generateWithLabels(generator, [Area.FirstPrinciplesDifferentiation, Area.FunctionLocalLimitBehavior], spec)?.data.task).toBe('derivative');
    expect(generateWithLabels(generator, [Area.DefiniteIntegral, Area.RiemannSum, Area.SequenceConvergence], spec)?.data.task).toBe('integral');
});
