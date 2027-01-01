import {Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {planCompatibility} from '../../../lib/compatibility.ts';
import {normalizeSchemaChoices} from '../../../lib/schema-choices.ts';
import {findSchemaFallbackContractIssues, generateWithLabels} from '../../../lib/utils.ts';
import {spec as msaTargets} from '../../../spec/kmk/secondary-msa.ts';
import {spec as ahrTargets} from '../../../spec/kmk/upper-secondary.ts';
import {JointEventToolViewSchema, spec as jointTool} from '../../../visuals/views/statistics/joint-event-tool/spec.ts';
import {JointEventVisualViewSchema, spec as jointVisual} from '../../../visuals/views/statistics/joint-event-visual/spec.ts';
import {TwoStageExperimentsGenerator} from './generator.ts';
import {TwoStageExperimentsGeneratorSchema as schema, spec} from './spec.ts';

it('selects the exact calculation from every active two-stage probability target', () => {
    const source = new TwoStageExperimentsGenerator();
    const supportedLabels = new Set<string>(schema.relation[0]);
    const cases = [
        [msaTargets, 'KMK.MSA22.im.g9h-joint-probability', 2, 'joint'],
        [msaTargets, 'KMK.MSA22.im.g9h-digital-joint-probability', 2, 'joint'],
        [msaTargets, 'KMK.MSA22.im.p2e-recognize-conditioning', 2, 'conditioning'],
        [msaTargets, 'KMK.MSA22.im.p2e-digital-recognize-conditioning', 2, 'conditioning'],
        [ahrTargets, 'KMK.AHR12.l1.z9a-reverse-conditioning', 1, 'reverse']
    ] as const;
    expect(findSchemaFallbackContractIssues(schema)).toEqual([]);
    expect(spec.generalLabels).toEqual([]);
    for (const [sourceTargets, id, count, relation] of cases) {
        const targets = sourceTargets.filter(target => target.id.startsWith(id + '~'));
        expect(targets, id).toHaveLength(count);
        for (const {labels} of targets) {
            const mathematicalLabels = labels.filter(label => supportedLabels.has(label));
            expect(schema.relation[1](mathematicalLabels)).toBe(relation);
            expect(generateWithLabels(source, labels, spec)?.data.query.kind).toBe(relation);
        }
    }
});

it.each([
    [jointTool, JointEventToolViewSchema], [jointVisual, JointEventVisualViewSchema]
] as const)('rejects crossed joint calculations and representations in $0.viewId', (view, viewSchema) => {
    function plan(targetLabels: readonly string[], viewRules = view.compatibility) {
        return planCompatibility({
            identity: {targetId: 'joint-probability-regression', generatorId: spec.generatorId, viewId: view.viewId},
            targetLabels, generatorLabels: spec.generalLabels, viewLabels: view.generalLabels,
            fields: [...normalizeSchemaChoices(schema, targetLabels, 'generator'),
                ...normalizeSchemaChoices(viewSchema, targetLabels, 'view')],
            viewRules
        });
    }
    const key = view.viewId === 'joint-event-tool' ? 'digital-joint-probability' : 'joint-probability';
    const targets = msaTargets.filter(({id}) => id.startsWith(`KMK.MSA22.im.g9h-${key}~`));
    expect(targets).toHaveLength(2);
    for (const {id, labels} of targets) {
        expect(plan(labels).supported, id).toBe(true);
    }
    const tree = [Area.MultiplicationProbabilityRule, Area.AdditionProbabilityRule];
    const table = [Area.FrequencyDistribution, Area.RelativeFrequency];
    for (const [representation, areas] of [[Scope.ProbabilityTree, table], [Scope.TwoWayTable, tree]] as const) {
        const crossedLabels = [Area.ProbabilityEvent, Scope.FixedLengthJointTrial, representation, ...view.generalLabels, ...areas];
        expect(plan(crossedLabels, view.compatibility?.filter(rule => rule.id !== 'joint-probability-representation')).supported).toBe(true);
        expect(plan(crossedLabels)).toMatchObject({supported: false, reason: 'incompatible-rules'});
    }
});
