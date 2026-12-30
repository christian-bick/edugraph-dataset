import {Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {createLabelDependencyEvaluator} from '../../../lib/label-dependencies.ts';
import {normalizeSchemaChoices} from '../../../lib/schema-choices.ts';
import {findSchemaFallbackContractIssues, generateWithLabels} from '../../../lib/utils.ts';
import {implementationTodos, spec as activeTargets} from '../../../spec/ccss/grade-07.ts';
import {spec as view} from '../../../visuals/views/ratio/multistep-percent-problem/spec.ts';
import {MultistepPercentRelationsGenerator} from './generator.ts';
import {MultistepPercentRelationsGeneratorSchema as schema, spec} from './spec.ts';

it('resolves all three approved percent tasks and covers the numeric label dependencies', () => {
    const targets = [...activeTargets, ...implementationTodos].filter(target =>
        target.id.startsWith('7.RP.A.3-multistep-percent~'));
    expect(targets).toHaveLength(3);
    expect(findSchemaFallbackContractIssues(schema)).toEqual([]);
    const evaluator = createLabelDependencyEvaluator();
    for (const target of targets) {
        const application = target.labels.includes(Area.PercentageRateApplication);
        const error = target.labels.includes(Area.AbsoluteNumberMagnitude);
        const [domain] = normalizeSchemaChoices(schema, target.labels, 'generator');
        expect(domain.alternatives.map(({labels}) => schema.profile[1]([...labels]))).toEqual(application
            ? ['linked-percent-adjustments', 'simple-interest'] : [error ? 'percent-error' : 'percent-change']);
        if (application) expect(domain.alternatives.map(({weight}) => weight)).toEqual([4, 1]);
        for (const choice of domain.alternatives) {
            const draw = generateWithLabels(new MultistepPercentRelationsGenerator(), [...choice.labels])!;
            const labels = [...spec.generalLabels!, ...draw.labels, ...view.generalLabels];
            expect(labels).toEqual(expect.arrayContaining([Scope.ArabicNumerals, Scope.Base10]));
            expect(labels).toEqual(expect.arrayContaining(target.labels));
            const linked = draw.data.kind === 'linked-percent-adjustments';
            expect(labels.includes(Scope.MultipleFramesOfReference)).toBe(linked);
            expect(labels.includes(Scope.SingleFrameOfReference)).toBe(!linked);
            expect(labels.includes(Area.AbsoluteNumberMagnitude)).toBe(error);
            expect(labels.includes(Area.Subtraction)).toBe(!application);
            expect(labels.includes(Scope.TwoOperands)).toBe(!application);
            const annotations = evaluator.evaluate(labels);
            expect(annotations.errors).toEqual([]);
            expect(annotations.conflicts).toEqual([]);
            expect(annotations.assessments.filter(item => item.status === 'missing')).toEqual([]);
        }
    }
});
