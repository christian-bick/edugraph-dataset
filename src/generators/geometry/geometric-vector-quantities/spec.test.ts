import {Ability, Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {planModelCompatibility} from '../../../lib/model-compatibility.ts';
import {extractConfig, findSchemaFallbackContractIssues} from '../../../lib/utils.ts';
import {implementationTodos, spec as activeTargets} from '../../../spec/ccss/highschool-n-vm.ts';
import {spec as compute} from '../../../visuals/views/operations/displacement-components-compute/spec.ts';
import {spec as draw} from '../../../visuals/views/operations/vector-directed-segment-draw/spec.ts';
import {spec as classify} from '../../../visuals/views/operations/vector-quantity-classify/spec.ts';
import {spec as write} from '../../../visuals/views/operations/vector-symbol-write/spec.ts';
import {GeometricVectorQuantitiesGeneratorSchema as schema, spec} from './spec.ts';

it('routes four actual target actions independently and preserves the components versus vector-notation evidence', () => {
    const generator = {generatorId: spec.generatorId, generalLabels: spec.generalLabels, schema, spec};
    const views = [classify, draw, write, compute].map(v => ({viewId: v.viewId, generalLabels: v.generalLabels, schema: {}, spec: v}));
    const targets = [...activeTargets, ...implementationTodos].filter(t => t.id.startsWith('N-VM.A.1-') || t.id.startsWith('N-VM.A.2-'));
    expect(targets).toHaveLength(4);
    expect(findSchemaFallbackContractIssues(schema)).toEqual([]);
    for (const t of targets) {
        const action = t.labels.includes(Ability.ConceptClassification) ? classify : t.labels.includes(Ability.VisualArticulation) ? draw
            : t.labels.includes(Ability.Formalization) ? write : compute;
        expect(views.filter(v => planModelCompatibility(t, generator, v).supported).map(v => v.viewId)).toEqual([action.viewId]);
        expect(extractConfig(schema, t.labels).config.focus).toBe(t.labels.includes(Area.VectorNotation) ? 'notation'
            : t.labels.includes(Area.VectorComponents) ? 'displacement' : 'quantity');
    }
});
