import {Ability, Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {planCompatibility} from '../../../lib/compatibility.ts';
import {normalizeSchemaChoices} from '../../../lib/schema-choices.ts';
import {generateWithLabels} from '../../../lib/utils.ts';
import {implementationTodos, spec as activeTargets} from '../../../spec/ccss/highschool-a-apr.ts';
import {spec as closure} from '../../../visuals/views/operations/polynomial-closure-explanation/spec.ts';
import {spec as calculation} from '../../../visuals/views/operations/polynomial-operation-calculation/spec.ts';
import {PolynomialOperationRelationsGenerator} from './generator.ts';
import {spec} from './spec.ts';

const generator = new PolynomialOperationRelationsGenerator();
function supports(labels: string[], view: typeof calculation) {
    return planCompatibility({identity: {targetId: 'polynomial', generatorId: spec.generatorId, viewId: view.viewId},
        generatorLabels: spec.generalLabels, viewLabels: view.generalLabels, targetLabels: labels, viewRules: view.compatibility,
        fields: normalizeSchemaChoices(generator.schema, labels, 'generator')}).supported;
}

it('routes the three operations and the generalization to their respective views', () => {
    const targets = [...implementationTodos, ...activeTargets].filter(target => target.id.startsWith('A-APR.A.1-'));
    expect(targets.length).toBe(4);
    for (const {labels} of targets) {
        const general = labels.includes(Area.OperationClosure);
        expect(supports(labels, closure)).toBe(general);
        expect(supports(labels, calculation)).toBe(!general);
        const data = generateWithLabels(generator, labels)?.data;
        if (general) expect(data?.integerExamples).toHaveLength(2);
        else expect(data?.operation).toBe(labels.includes(Area.AlgebraicExpressionAddition) ? 'sum'
            : labels.includes(Area.AlgebraicExpressionSubtraction) ? 'difference' : 'product');
    }
});

it('requires a requested polynomial task', () => {
    expect(supports([Area.AlgebraicExpressionAddition, Ability.ProcedureExecution], calculation)).toBe(false);
    expect(supports([Area.OperationClosure, Ability.ConceptGeneralization], closure)).toBe(false);
});
