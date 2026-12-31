import {Ability, Area, Scope} from 'edugraph-ts';
import {describe, expect, it} from 'vitest';
import {planCompatibility} from '../../../lib/compatibility.ts';
import {extractSchemaLabels, generateWithLabels} from '../../../lib/utils.ts';
import {ShapePatternsGenerator} from './generator.ts';
import {spec} from './spec.ts';

const generator = new ShapePatternsGenerator();

describe('ShapePatternsGenerator spec integration', () => {
    it('keeps invariant pattern and geometry labels in general capabilities', () => {
        expect(spec.generalLabels).toEqual([
            Scope.VisualGeometry
        ]);
    });

    it.each([
        [[Area.PatternGeneration, Ability.VisualArticulation], 'generate'],
        [[Area.EmergentFeatureRecognition, Ability.ConceptClassification], 'identify'],
        [[
            Area.PatternGeneration,
            Area.EmergentFeatureRecognition,
            Ability.ProcedureUnderstanding,
            Ability.TextualArticulation
        ], 'explain']
    ] as const)('resolves %j through the neutral payload for the %s view role', (labels, _task) => {
        const stub = generateWithLabels(generator, [
            Scope.VisualGeometry,
            ...labels
        ])!;

        expect(stub).not.toBeNull();
        expect(stub.data.sequence).toHaveLength(6);
        expect(['growth-parity', 'rotation-axis']).toContain(stub.data.patternKind);
        expect(stub.labels).toEqual(expect.arrayContaining(
            labels.filter(label => label === Area.PatternGeneration
                || label === Area.EmergentFeatureRecognition)
        ));
        expect(stub.labels).not.toContain(Ability.VisualArticulation);
        expect(stub.labels).not.toContain(Ability.ConceptClassification);
        expect(stub.labels).not.toContain(Ability.ProcedureUnderstanding);
        expect(stub.labels).not.toContain(Ability.TextualArticulation);
    });

    it('requires an Area-defined task even when an ability is supplied', () => {
        expect(generateWithLabels(generator, [
            Scope.VisualGeometry,
            Ability.TextualArticulation
        ])).toBeNull();
    });

    it.each([Ability.ConceptClassification, Ability.TextualArticulation])('selects a varied recurrence for a %s rule task', ability => {
        const labels = [Scope.VisualGeometry, Area.GenerativeRuleRecognition, ability];
        const stub = generateWithLabels(generator, labels)!;
        expect(stub.data.sequence).toHaveLength(6);
        expect(stub.labels).toEqual([]);
        expect(extractSchemaLabels(generator.schema)).toEqual([Area.PatternGeneration, Area.EmergentFeatureRecognition]);
    });

    it.each([
        [false, [], false], [false, [Area.PatternGeneration], true],
        [false, [Area.EmergentFeatureRecognition], true], [true, [], true],
        [true, [Area.PatternGeneration], false], [true, [Area.EmergentFeatureRecognition], false]
    ] as const)('checks the compatibility boundary for a rule-recognition request %s and legacy capabilities %j',
        (recognition, currentCapabilities, supported) => {
            const viewLabels = recognition ? [Area.GenerativeRuleRecognition] : [];
            expect(planCompatibility({
                identity: {targetId: 'shape-pattern-test', generatorId: spec.generatorId, viewId: 'pattern-test-view'},
                targetLabels: [Scope.VisualGeometry, ...viewLabels],
                generatorLabels: [...spec.generalLabels!, ...currentCapabilities],
                viewLabels,
                generatorRules: spec.compatibility,
                fields: []
            }).supported).toBe(supported);
        });
});
