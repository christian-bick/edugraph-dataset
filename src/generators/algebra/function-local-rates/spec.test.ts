import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {findSchemaFallbackContractIssues, generateWithLabels} from '../../../lib/utils.ts';
import {FunctionLocalRatesGenerator} from './generator.ts';
import {FunctionLocalRatesGeneratorSchema, spec} from './spec.ts';

it('selects only the six exact authored mathematical capabilities', () => {
    const generator = new FunctionLocalRatesGenerator();
    expect(findSchemaFallbackContractIssues(FunctionLocalRatesGeneratorSchema)).toEqual([]);
    const profiles = [
        [[Area.FunctionSlope, Area.InstantaneousRateOfChange], 'tangent'],
        [[Area.Differentiation, Area.InstantaneousRateOfChange], 'instantaneous'],
        [[Area.InstantaneousRateOfChange], 'instantaneous-meaning'],
        [[Area.DerivativeFunction, Area.Differentiation], 'rate-rule'],
        [[Area.DerivativeFunction, Area.FunctionSign], 'rate-behavior'],
        [[Area.InstantaneousRateOfChange, Area.LinearApproximation], 'linearization']
    ] as const;
    for (const [labels, task] of profiles) {
        expect(generateWithLabels(generator, [...labels], spec)?.data.task).toBe(task);
    }
});
