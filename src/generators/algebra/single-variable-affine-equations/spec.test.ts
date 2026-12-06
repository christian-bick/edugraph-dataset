import {expect, it} from 'vitest';
import {Area, Scope} from 'edugraph-ts';
import {findSchemaFallbackContractIssues, generateWithLabels} from '../../../lib/utils.ts';
import {implementationTodos, spec as activeTargets} from '../../../spec/ccss/grade-08.ts';
import {SingleVariableAffineEquationsGenerator} from './generator.ts';
import {SingleVariableAffineEquationsGeneratorSchema as schema, spec} from './spec.ts';

it('draws each approved one-variable equation target with its requested profile', () => {
    const targets = [...implementationTodos, ...activeTargets].filter(target => target.id.startsWith('8.EE.C.7'));
    expect(targets).toHaveLength(12);
    expect(findSchemaFallbackContractIssues(schema)).toEqual([]);
    for (const {id, labels} of targets) {
        const result = generateWithLabels(new SingleVariableAffineEquationsGenerator(), labels);
        const profile = id.includes('construct') ? 'construct' : id.includes('classify') ? 'classify' : 'solve';
        expect(result?.data.profile).toBe(profile);
    }
});

it('allows rewrite capabilities only with a solve profile and requires a concrete side structure', () => {
    const rule = spec.compatibility![0]!;
    const accept = (...labels: string[]) => rule.predicate({
        has: (_, label) => labels.includes(label),
        exact: (_, label) => labels.includes(label)
    });
    expect(accept(Scope.RationalNumbers, Scope.ExpressionOnBothSides, Area.DistributingLinearCombinations)).toBe(true);
    expect(accept(Scope.RationalNumbers)).toBe(false);
    expect(accept(Area.Equation, Area.SolutionSet)).toBe(true);
    expect(accept(Area.ConstraintTransformationLogic, Scope.ExpressionOnOneSide)).toBe(true);
    expect(accept(Area.ConstraintTransformationLogic, Scope.ExpressionOnOneSide, Area.CollectingLinearTerms)).toBe(false);
    expect(accept(Area.ConstraintTransformationLogic)).toBe(false);
});
