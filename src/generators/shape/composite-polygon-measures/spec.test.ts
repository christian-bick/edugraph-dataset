import {Ability, Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {createLabelDependencyEvaluator} from '../../../lib/label-dependencies.ts';
import {normalizeSchemaChoices} from '../../../lib/schema-choices.ts';
import {getTargetPolicyLabels} from '../../../lib/target-policies.ts';
import {implementationTodos, spec as activeTargets} from '../../../spec/ccss/grade-07.ts';
import {CompositePolygonMeasuresGeneratorSchema as schema, spec} from './spec.ts';

it('provides exactly the two approved pentagon variants without replacing the existing quadrilateral route', () => {
    const required = getTargetPolicyLabels(spec.compatibility, 'require');
    const targets = [...activeTargets, ...implementationTodos].filter(({id}) => id.startsWith('7.G.B.6-')
        && (id.includes('polygonal-area') || id.includes('quadrilateral-piece-areas')));
    const admitted = targets.filter(({labels}) => required.every(label => labels.includes(label)));
    const evaluator = createLabelDependencyEvaluator();
    const abilities = new Set<string>(Object.values(Ability));
    expect(required).toEqual(expect.arrayContaining([Area.Pentagon, Area.Addition]));
    expect(admitted).toHaveLength(2);
    expect(admitted.map(({labels}) => labels.includes(Ability.TextualReception)).sort()).toEqual([false, true]);
    for (const {labels} of admitted) {
        expect(new Set(spec.generalLabels)).toEqual(new Set(labels.filter(label => !abilities.has(label))));
        expect(normalizeSchemaChoices(schema, labels, 'generator')).toEqual([]);
        const annotations = evaluator.evaluate(labels);
        expect(annotations.errors).toEqual([]);
        expect(annotations.conflicts).toEqual([]);
        expect(annotations.assessments.filter(item => item.status === 'missing')).toEqual([]);
    }
});
