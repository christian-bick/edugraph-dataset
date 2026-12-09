import {expect, it} from 'vitest';
import {assessLabelDependencyCoverage} from '../../../lib/label-dependency-coverage.ts';
import {planModelCompatibility} from '../../../lib/model-compatibility.ts';
import {generatePlannedDraw} from '../../../lib/planned-generation.ts';
import {implementationTodos, spec as active} from '../../../spec/ccss/highschool-n-cn.ts';
import {spec as unit} from '../../../visuals/views/operations/imaginary-unit-definition/spec.ts';
import {spec as standard} from '../../../visuals/views/operations/complex-standard-form/spec.ts';
import generator from './generator.ts';
import {spec} from './spec.ts';

it('matches only the intended N-CN source definitions and produces complete annotations', () => {
    const model = {generatorId: spec.generatorId, generalLabels: spec.generalLabels, schema: generator.schema, spec};
    let count = 0;
    for (const target of [...implementationTodos, ...active]) for (const [view, fragment] of [[unit, 'specify-imaginary-unit'], [standard, 'express-standard-form']] as const) {
        const match = planModelCompatibility(target, model, {viewId: view.viewId, generalLabels: view.generalLabels, schema: {}, spec: view});
        expect(match.supported, target.id).toBe(target.id.includes(fragment));
        if (!match.supported) continue;
        count++;
        const sampleKey = [target.id, spec.generatorId, view.viewId, 'train', 'solution', 'inst:0'].join('#');
        const draw = generatePlannedDraw({generator, generatorSpec: spec, viewSchema: {}, viewSpec: view,
            plan: match.plan, sampleKey, seed: 387, attempt: 1});
        expect(draw.stub).toBeTruthy();
        expect(assessLabelDependencyCoverage({generatorId: spec.generatorId, viewId: view.viewId, kind: 'sample',
            labels: draw.labels, resolvedAreas: draw.resolvedAreas}).failures).toEqual([]);
    }
    expect(count).toBe(2);
});
