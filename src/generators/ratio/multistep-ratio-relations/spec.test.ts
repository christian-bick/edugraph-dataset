import {Ability, Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {createLabelDependencyEvaluator} from '../../../lib/label-dependencies.ts';
import {findSchemaFallbackContractIssues} from '../../../lib/utils.ts';
import {implementationTodos, spec as activeTargets} from '../../../spec/ccss/grade-07.ts';
import {MultistepRatioRelationsGeneratorSchema, spec} from './spec.ts';

it('owns the invariant ratio, scale and positive rational domain for the Grade 7 target', () => {
    const target = [...activeTargets, ...implementationTodos].find(target =>
        target.id.startsWith('7.RP.A.3-multistep-ratio~'));
    expect(target).toBeDefined();
    expect(spec.generalLabels).toEqual([
        Area.ProportionalScaling, Area.RatioEquivalence, Scope.RationalNumbers,
        Scope.NumbersWithoutNegatives, Scope.NumbersWithoutZero, Scope.NumbersSmaller10, Scope.MultiStep
    ]);
    const emittedLabels = [...target!.labels, Scope.NumbersWithoutZero, Scope.NumbersSmaller10];
    expect(new Set([...spec.generalLabels!, Ability.TextualReception, Ability.ProcedureExecution])).toEqual(
        new Set(emittedLabels));
    expect(findSchemaFallbackContractIssues(MultistepRatioRelationsGeneratorSchema)).toEqual([]);
    const annotations = createLabelDependencyEvaluator().evaluate(emittedLabels);
    expect(annotations.errors).toEqual([]);
    expect(annotations.conflicts).toEqual([]);
    expect(annotations.assessments.filter(item => item.status === 'missing')).toEqual([]);
});
