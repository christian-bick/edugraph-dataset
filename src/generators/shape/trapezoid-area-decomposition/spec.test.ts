import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {planCompatibility} from '../../../lib/compatibility.ts';
import {capabilitySatisfies} from '../../../lib/ontology.ts';
import {spec as targets} from '../../../spec/ccss/grade-07.ts';
import {spec as view} from '../../../visuals/views/shape/polygon-area-decomposition/spec.ts';
import {spec as generator} from './spec.ts';

it('matches the plain Grade 7 trapezoid decomposition with parallelism evidence', () => {
    const related = targets.filter(target => target.id.startsWith('7.G.B.6-measure-polygonal-area~')
        && target.labels.includes(Area.Trapezoid));
    expect(related).toHaveLength(1);
    const {id, labels} = related[0]!;
    expect(labels).toContain(Area.ParallelismRelation);
    // A rectangle can satisfy the outer-shape label. The explicit parallel cut distinguishes this task.
    expect(capabilitySatisfies(Area.Rectangle, Area.Trapezoid)).toBe(true);
    expect(capabilitySatisfies(Area.Rectangle, Area.ParallelismRelation)).toBe(false);
    expect(planCompatibility({identity: {targetId: id, generatorId: generator.generatorId, viewId: view.viewId},
        targetLabels: labels, generatorLabels: generator.generalLabels, viewLabels: view.generalLabels,
        generatorRules: generator.compatibility, viewRules: view.compatibility, fields: []}).supported).toBe(true);
});
