import {Ability, Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {planCompatibility} from '../../../lib/compatibility.ts';
import {generateWithLabels} from '../../../lib/utils.ts';
import {implementationTodos, spec as activeTargets} from '../../../spec/ccss/highschool-a-apr.ts';
import {spec as execute} from '../../../visuals/views/operations/binomial-expansion-execution/spec.ts';
import {spec as interpret} from '../../../visuals/views/operations/binomial-expansion-interpretation/spec.ts';
import {BinomialExpansionsGenerator} from './generator.ts';
import {spec} from './spec.ts';

function supports(labels: string[], view: typeof execute) {
    return planCompatibility({identity: {targetId: 'binomial', generatorId: spec.generatorId, viewId: view.viewId},
        generatorLabels: spec.generalLabels, viewLabels: view.generalLabels, targetLabels: labels, viewRules: view.compatibility, fields: []}).supported;
}

it('covers the two approved binomial theorem tasks with one producer and distinct learner actions', () => {
    const targets = [...implementationTodos, ...activeTargets].filter(t => t.id.startsWith('A-APR.C.5-'));
    expect(targets.length).toBe(2);
    expect(spec.generalLabels).toEqual(expect.arrayContaining([Area.BinomialTheorem, Scope.IntegerExponent, Scope.PositiveExponent]));
    for (const {labels} of targets) {
        const execution = labels.includes(Ability.ProcedureExecution);
        expect(supports(labels, execute)).toBe(execution);
        expect(supports(labels, interpret)).toBe(!execution);
        expect(generateWithLabels(new BinomialExpansionsGenerator(), labels)?.data.power).toBeGreaterThan(0);
    }
    expect(supports([Scope.IntegerExponent, Ability.ProcedureExecution], execute)).toBe(false);
    expect(supports([Ability.Interpretation], interpret)).toBe(false);
});
