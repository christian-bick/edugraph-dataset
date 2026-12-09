import {expect, it} from 'vitest';
import {assessLabelDependencyCoverage} from '../../../lib/label-dependency-coverage.ts';
import {planModelCompatibility} from '../../../lib/model-compatibility.ts';
import {generatePlannedDraw} from '../../../lib/planned-generation.ts';
import {implementationTodos, spec as active} from '../../../spec/ccss/highschool-n-cn.ts';
import {spec as ComplexPlaneSegmentCalculation} from '../../../visuals/views/operations/complex-plane-segment-calculation/spec.ts';
import generator from './generator.ts';
import {spec} from './spec.ts';

it('routes only the planned source targets with complete annotations', () => {
    const model = {generatorId: spec.generatorId, generalLabels: spec.generalLabels, schema: generator.schema, spec};
    let count = 0;
    for (const target of [...implementationTodos, ...active]) for (const [view, prefix] of [[ComplexPlaneSegmentCalculation, 'N-CN.B.6-']] as const) {
        const match = planModelCompatibility(target, model, {viewId: view.viewId, generalLabels: view.generalLabels, schema: {}, spec: view});
        expect(match.supported, target.id).toBe(target.id.startsWith(prefix));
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
