import {Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {findSchemaFallbackContractIssues, generateWithLabels} from '../../../lib/utils.ts';
import {implementationTodos, spec as active} from '../../../spec/kmk/upper-secondary.ts';
import {NaturalExponentialInversePairsGenerator} from './generator.ts';
import {NaturalExponentialInversePairsGeneratorSchema, spec} from './spec.ts';

it('supports the exact authored natural inversion request with both scopes', () => {
    const targets = [...implementationTodos, ...active].filter(({id}) => id.startsWith('KMK.AHR12.l1.r3s-natural-inverse-laws~'));
    expect(targets).toHaveLength(1);
    const labels = targets[0]!.labels;
    expect(findSchemaFallbackContractIssues(NaturalExponentialInversePairsGeneratorSchema)).toEqual([]);
    expect(spec.generalLabels).toEqual([
        Area.Logarithm, Area.Exponentiation, Area.FunctionInversion, Scope.LogarithmsBaseE, Scope.PowersOfE
    ]);
    const accepts = (target: readonly string[]) => spec.compatibility![0]!.predicate({
        exact: (scope, label) => scope === 'target' && target.includes(label),
        has: (scope, label) => scope === 'target' && target.includes(label)
    });
    expect(accepts(labels)).toBe(true);
    expect(accepts(labels.filter(label => label !== Scope.PowersOfE))).toBe(false);
    expect(accepts(labels.filter(label => label !== Area.FunctionInversion))).toBe(false);
    expect(generateWithLabels(new NaturalExponentialInversePairsGenerator(), labels)?.data.kind).toBe('natural-exponential-inverse-pair');
});
