import {expect, it} from 'vitest';
import {assessLabelDependencyCoverage} from '../../../lib/label-dependency-coverage.ts';
import {planModelCompatibility} from '../../../lib/model-compatibility.ts';
import {generatePlannedDraw} from '../../../lib/planned-generation.ts';
import {implementationTodos, spec as active} from '../../../spec/ccss/highschool-f-if.ts';
import {implementationTodos as cedTodos,spec as ced} from '../../../spec/ccss/highschool-a-ced.ts';
import {spec as apr} from '../../../spec/ccss/highschool-a-apr.ts';
import {spec as view,FunctionFeatureGraphConstructionViewSchema as viewSchema} from '../../../visuals/views/operations/function-feature-graph-construction/spec.ts';
import generator from './generator.ts';
import {spec} from './spec.ts';

it('matches only the ten hand/tool profile pairs and yields complete annotations',()=>{
    const model={generatorId:spec.generatorId,generalLabels:spec.generalLabels,schema:generator.schema,spec};
    let count=0;
    for (const target of [...implementationTodos,...active,...ced,...cedTodos,...apr]) {
        const match=planModelCompatibility(target,model,{viewId:view.viewId,generalLabels:view.generalLabels,schema:viewSchema,spec:view});
        const expected=/^F-IF\.C\.7[abde]-/.test(target.id) && !target.id.includes('trigonometric');
        expect(match.supported,target.id).toBe(expected);
        if(!match.supported) continue;
        count++;
        const sampleKey=[target.id,spec.generatorId,view.viewId,'train','solution','inst:0'].join('#');
        const draw=generatePlannedDraw({generator,generatorSpec:spec,viewSchema,viewSpec:view,plan:match.plan,sampleKey,seed:21,attempt:1});
        expect(draw.stub).toBeTruthy();
        expect(assessLabelDependencyCoverage({generatorId:spec.generatorId,viewId:view.viewId,kind:'sample',
            labels:draw.labels,resolvedAreas:draw.resolvedAreas}).failures).toEqual([]);
    }
    expect(count).toBe(20);
});
