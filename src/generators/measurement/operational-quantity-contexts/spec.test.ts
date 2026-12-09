import {Ability, Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {planCompatibility} from '../../../lib/compatibility.ts';
import {normalizeSchemaChoices} from '../../../lib/schema-choices.ts';
import {generateWithLabels} from '../../../lib/utils.ts';
import {implementationTodos, spec as activeTargets} from '../../../spec/ccss/highschool-n-q.ts';
import {ModelQuantityDefinitionViewSchema, spec as view} from '../../../visuals/views/measurement/model-quantity-definition/spec.ts';
import {OperationalQuantityContextsGenerator} from './generator.ts';
import {spec} from './spec.ts';

const generator = new OperationalQuantityContextsGenerator();
function supports(labels: string[]) {
    return planCompatibility({
        identity: {targetId: 'quantity-definition', generatorId: spec.generatorId, viewId: view.viewId},
        generatorLabels: spec.generalLabels, viewLabels: view.generalLabels, targetLabels: labels, viewRules: view.compatibility,
        fields: [...normalizeSchemaChoices(generator.schema, labels, 'generator'),
            ...normalizeSchemaChoices(ModelQuantityDefinitionViewSchema, labels, 'view')]
    }).supported;
}

it('binds each authored N-Q.A.2 permutation exclusively to the applicable measure', () => {
    const targets = [...implementationTodos, ...activeTargets].filter(target => target.id.startsWith('N-Q.A.2-define-model-quantity~'));
    expect(targets).toHaveLength(3);
    for (const {labels} of targets) {
        const ratio = labels.includes(Area.RatioAntecedentInterpretation);
        const dimensions = labels.includes(Area.UnitDimensionality);
        expect(labels.includes(Area.RatioConsequentInterpretation)).toBe(ratio);
        const [field] = normalizeSchemaChoices(generator.schema, labels, 'generator');
        expect(field?.alternatives).toHaveLength(1);
        const selected = field!.alternatives[0]!.labels;
        if (ratio) expect(selected).toEqual(expect.arrayContaining([
            Scope.ProperFractions, Scope.NumbersWithoutNegatives, Scope.NumbersWithoutZero
        ]));
        else expect(selected).not.toContain(Scope.ProperFractions);
        expect(supports(labels)).toBe(true);
        expect(generateWithLabels(generator, labels)?.data.kind).toBe(ratio ? 'seat-occupancy' : dimensions ? 'standing-density' : 'boarding-count');
    }
});

it('requires a model-definition purpose beyond interpreting ratios or composing units', () => {
    for (const area of [Area.UnitDimensionality, Area.RatioAntecedentInterpretation]) {
        expect(supports([area, Ability.ConceptSpecification, Ability.RelevanceEvaluation])).toBe(false);
    }
});
