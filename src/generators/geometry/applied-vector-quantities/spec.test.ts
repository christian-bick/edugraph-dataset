import {Ability, Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {planModelCompatibility} from '../../../lib/model-compatibility.ts';
import {implementationTodos, spec as activeTargets} from '../../../spec/ccss/highschool-n-vm.ts';
import {AppliedVectorModelSolveViewSchema as viewSchema, spec as view} from '../../../visuals/views/operations/applied-vector-model-solve/spec.ts';
import {AppliedVectorQuantitiesGeneratorSchema as schema, spec} from './spec.ts';

it('requires both formalization of a vector relationship and execution of the physical calculation', () => {
    const generator = {generatorId: spec.generatorId, generalLabels: spec.generalLabels, schema, spec};
    const leaf = {viewId: view.viewId, generalLabels: view.generalLabels, schema: viewSchema, spec: view};
    const targets = [...activeTargets, ...implementationTodos].filter(t => t.id.startsWith('N-VM.A.3-'));
    expect(targets).toHaveLength(1);
    expect(planModelCompatibility(targets[0]!, generator, leaf).supported).toBe(true);
    expect(spec.generalLabels).toEqual([Area.Vector, Area.AlgebraicModeling]);
    for (const excluded of [Ability.ProcedureExecution, Ability.Formalization, Area.AlgebraicModeling]) {
        const labels = targets[0]!.labels.filter(label => label !== excluded);
        expect(planModelCompatibility({id: 'missing-requirement', labels}, generator, leaf).supported).toBe(false);
    }
});
