import {Ability, Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {planModelCompatibility} from '../../../lib/model-compatibility.ts';
import {normalizeSchemaChoices} from '../../../lib/schema-choices.ts';
import {spec as assignment} from '../../../visuals/views/measure/formula-unit-assignment/spec.ts';
import {spec as meaning} from '../../../visuals/views/measure/formula-unit-meaning/spec.ts';
import {spec as chain} from '../../../visuals/views/measure/quantity-unit-chain/spec.ts';
import {DimensionedQuantityModelsGeneratorSchema as schema, spec} from './spec.ts';

const producer = {generatorId: spec.generatorId, generalLabels: spec.generalLabels, spec, schema};
const views = [chain, assignment, meaning];
const targets = [
    [Area.UnitDimensionality, Scope.MultiStep, Ability.ProcedureComposition, Ability.ProcedureExecution],
    [Area.UnitDimensionality, Scope.SymbolicAlgebraicRepresentation, Ability.Formalization],
    [Area.UnitDimensionality, Scope.SymbolicAlgebraicRepresentation, Ability.Interpretation]
];

it('gives each requested task exactly its own view with only the chain claiming multistep work', () => {
    expect(spec.generalLabels).toEqual([Area.UnitDimensionality]);
    targets.forEach((labels, index) => {
        expect(normalizeSchemaChoices(schema, labels, 'generator')[0]?.alternatives.map(choice => choice.labels))
            .toEqual(index === 0 ? [[Scope.MultiStep]] : [[]]);
        const supported = views.filter(view => planModelCompatibility({id: 'dimensional-task', labels}, producer,
            {viewId: view.viewId, generalLabels: view.generalLabels, spec: view, schema: {}}).supported);
        expect(supported).toEqual([views[index]]);
    });
});

it.each([Area.Multiplication, Area.Division])('keeps the existing Grade 6 binary task with its own producer', operation => {
    const labels = [Area.UnitDimensionality, Scope.RationalNumbers, Ability.ProcedureExecution, Ability.ProcedureUnderstanding, operation];
    expect(planModelCompatibility({id: 'unit-products-quotients', labels}, producer,
        {viewId: chain.viewId, generalLabels: chain.generalLabels, spec: chain, schema: {}}).supported).toBe(false);
});
