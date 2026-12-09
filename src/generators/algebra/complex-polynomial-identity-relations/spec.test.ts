import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {assessLabelDependencyCoverage} from '../../../lib/label-dependency-coverage.ts';
import {planModelCompatibility} from '../../../lib/model-compatibility.ts';
import {generatePlannedDraw} from '../../../lib/planned-generation.ts';
import {implementationTodos, spec as active} from '../../../spec/ccss/highschool-n-cn.ts';
import {spec as rewrite} from '../../../visuals/views/operations/complex-polynomial-identity-rewrite/spec.ts';
import {spec as theorem} from '../../../visuals/views/operations/fundamental-theorem-statement/spec.ts';
import generator from './generator.ts';
import {spec} from './spec.ts';

it('matches only the three specific identities and the general theorem statement in N-CN', () => {
    const targets = [...implementationTodos, ...active];
    const model = {generatorId: spec.generatorId, generalLabels: spec.generalLabels, schema: generator.schema, spec};
    let matches = 0;
    for (const target of targets) for (const view of [rewrite, theorem]) {
        const result = planModelCompatibility(target, model, {viewId: view.viewId, generalLabels: view.generalLabels, schema: {}, spec: view});
        const shouldMatch = view === theorem ? target.id.includes('C.9-state-') : target.id.includes('C.8-');
        expect(result.supported, target.id + '/' + view.viewId).toBe(shouldMatch);
        if (!result.supported) continue;
        matches++;
        const key = [target.id, spec.generatorId, view.viewId, 'train', 'question', 'inst:0'].join('#');
        for (const seed of [17, 119, 300]) {
            const draw = generatePlannedDraw({generator, generatorSpec: spec, viewSchema: {}, viewSpec: view,
                plan: result.plan, sampleKey: key, seed, attempt: 1});
            const gate = assessLabelDependencyCoverage({generatorId: spec.generatorId, viewId: view.viewId, kind: 'sample',
                labels: draw.labels, resolvedAreas: draw.resolvedAreas});
            expect(gate.failures).toEqual([]);
            if (view === rewrite) {
                const family = target.labels.includes(Area.PolynomialRewriting) ? 'sum-of-cubes'
                    : target.labels.includes(Area.BinomialSquareIdentities) ? 'binomial-square' : 'difference-of-squares';
                expect(draw.stub?.data.family).toBe(family);
            }
        }
    }
    expect(matches).toBe(4);
});
