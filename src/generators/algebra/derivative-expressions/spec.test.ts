import {Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {findSchemaFallbackContractIssues, generateWithLabels} from '../../../lib/utils.ts';
import {DerivativeExpressionsGenerator} from './generator.ts';
import {DerivativeExpressionsGeneratorSchema, spec} from './spec.ts';

it('selects the exact seven authored mathematics profiles', () => {
    const source = new DerivativeExpressionsGenerator();
    const profiles = [
        [[Area.ConstantDerivativeIdentity], 'constant'],
        [[Area.PowerDerivativeIdentity], 'power'],
        [[Area.ExponentialDerivativeIdentity], 'exponential'],
        [[Area.TrigonometricDerivativeIdentities, Scope.RadianScale], 'trigonometric'],
        [[Area.DerivativeLinearity], 'linearity'],
        [[Area.ProductRule], 'product'],
        [[Area.ChainRule, Area.FunctionComposition], 'composition']
    ] as const;
    expect(findSchemaFallbackContractIssues(DerivativeExpressionsGeneratorSchema)).toEqual([]);
    for (const [labels, task] of profiles) expect(generateWithLabels(source, [...labels], spec)?.data.task).toBe(task);
});
