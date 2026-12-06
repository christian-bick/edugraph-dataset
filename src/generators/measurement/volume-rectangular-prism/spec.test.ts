import {Ability, Area, Scope} from 'edugraph-ts/generated';
import {describe, expect, it} from 'vitest';
import {extractConfig, generateWithLabels, findSchemaFallbackContractIssues} from '../../../lib/utils.ts';
import {planCompatibility} from '../../../lib/compatibility.ts';
import {generatePlannedDraw, resolvePlannedConfigurations} from '../../../lib/planned-generation.ts';
import {normalizeSchemaChoices, resolveSchemaChoices} from '../../../lib/schema-choices.ts';
import {capabilitySatisfies} from '../../../lib/ontology.ts';
import {setSeed} from '../../../lib/random.ts';
import {spec as wholeNumberVolumeSource} from '../../../spec/ccss/grade-05.ts';
import {spec as fractionalVolumeSource, implementationTodos} from '../../../spec/ccss/grade-06.ts';
import type {ViewSpec} from '../../../types/view-spec.ts';
import {spec as packingCount} from '../../../visuals/views/measure/volume-fractional-packing-count/spec.ts';
import {spec as packingExplanation} from '../../../visuals/views/measure/volume-packing-product-explanation/spec.ts';
import {spec as productModel} from '../../../visuals/views/measure/volume-product-model/spec.ts';
import {spec as formulaExecution} from '../../../visuals/views/measure/volume-formula-execution/spec.ts';
import {spec as formulaStory} from '../../../visuals/views/measure/volume-formula-story/spec.ts';
import {VolumeRectangularPrismGenerator} from './generator.ts';
import {VolumeRectangularPrismGeneratorSchema, spec} from './spec.ts';
import {prismQuantityProfiles, prismRelationProfiles} from './quantity-profiles.ts';

const commonLabels = [Area.VolumeCalculation, Area.RectangularPrism, Area.Multiplication];
const leaves = [packingCount, packingExplanation, productModel, formulaExecution, formulaStory];
function plan(labels: readonly string[], view: ViewSpec, id = 'prism-volume') {
    return planCompatibility({identity: {targetId: id, generatorId: spec.generatorId, viewId: view.viewId}, targetLabels: labels,
        generatorLabels: spec.generalLabels, viewLabels: view.generalLabels, generatorRules: spec.compatibility, viewRules: view.compatibility,
        fields: [...normalizeSchemaChoices(VolumeRectangularPrismGeneratorSchema, labels, 'generator'), ...normalizeSchemaChoices({}, labels, 'view')]});
}

describe('volume-rectangular-prism precise profile integration', () => {
    it('owns invariant geometry and resolves all selected native partitions exactly', () => {
        expect(spec.generalLabels).toEqual(commonLabels);
        expect(Object.keys(VolumeRectangularPrismGeneratorSchema)).toEqual(['quantityProfile']);
        expect(findSchemaFallbackContractIssues(VolumeRectangularPrismGeneratorSchema)).toEqual([]);
        for (const partition of prismQuantityProfiles) {
            const resolution = resolveSchemaChoices(VolumeRectangularPrismGeneratorSchema, partition.labels, {quantityProfile: partition.labels});
            expect(resolution.config.quantityProfile).toEqual(partition.config);
            expect(new Set(resolution.resolvedLabels)).toEqual(new Set(partition.labels));
            for (const label of Object.values(Ability)) expect(partition.labels).not.toContain(label);
        }
    });
    it('preserves all eleven coarse contexts and native probability mass without broadening integer-only targets', () => {
        for (const [numberLabel, numberDomain] of [[Scope.IntegerNumbers, 'integer'], [Scope.FractionNumbers, 'fractional']] as const) {
            for (const [relations, relationProfile] of prismRelationProfiles) {
                const labels = [...commonLabels, numberLabel, ...relations];
                const result = plan(labels, {viewId: 'prism-domain-probe', generalLabels: []});
                expect(result.supported).toBe(numberDomain !== 'integer' || relationProfile !== 'packing-count');
                if (!result.supported) continue;
                // Exact selected relation bundles preserve their historical targets; target constraints
                // can still admit stronger relation profiles where the original matcher did so.
                for (let seed = 0; seed < 8; seed++) {
                    const resolved = resolvePlannedConfigurations({generatorSchema: VolumeRectangularPrismGeneratorSchema, viewSchema: {}, plan: result.plan,
                        sampleKey: 'prism-volume#volume-rectangular-prism#prism-domain-probe#train#question#inst:0', seed, attempt: 1});
                    expect(resolved.generatorConfig).toMatchObject({quantityProfile: {numberDomain}});
                }
            }
        }
        expect(plan([...commonLabels, Scope.CubeScale, Scope.TwoOperands], {viewId: 'bad-profile', generalLabels: []}).supported).toBe(false);
    });
    it('executes all thirteen authored target routes only through their compatible leaf', () => {
        const old = wholeNumberVolumeSource.filter(target => target.id.startsWith('5.MD.C.5a-') || target.id.startsWith('5.MD.C.5b-'));
        const fresh = [...fractionalVolumeSource, ...implementationTodos].filter(target => target.id.startsWith('6.G.A.2-fractional-'));
        expect(old).toHaveLength(7); expect(fresh).toHaveLength(6);
        for (const target of [...old, ...fresh]) {
            const expected = target.labels.includes(Ability.VisualArticulation) ? productModel
                : target.labels.includes(Ability.Formalization) ? packingExplanation
                    : target.labels.includes(Area.MeasuringVolume) ? packingCount
                        : target.labels.includes(Ability.TextualReception) ? formulaStory : formulaExecution;
            for (const view of leaves) {
                const result = plan(target.labels, view, target.id);
                expect(result.supported, target.id + ' -> ' + view.viewId).toBe(view === expected);
                if (!result.supported) continue;
                const draw = generatePlannedDraw({generator: new VolumeRectangularPrismGenerator(), viewSchema: {}, plan: result.plan,
                    sampleKey: target.id + '#volume-rectangular-prism#' + view.viewId + '#train#question#inst:0', seed: 471, attempt: 1});
                for (const label of target.labels) expect(draw.labels.some(value => capabilitySatisfies(value, label))).toBe(true);
                expect(draw.stub!.data.kind).toBe(fresh.includes(target) ? 'fractional-rectangular-prism-volume' : 'rectangular-prism-volume');
            }
        }
    });
    it('retains exact coarse relation choices and integer-only admission in direct resolution', () => {
        for (const [relations, relationProfile] of prismRelationProfiles) for (const [label, numberDomain] of [[Scope.IntegerNumbers, 'integer'], [Scope.FractionNumbers, 'fractional']] as const) {
            const labels = [...relations, label];
            if (relationProfile === 'packing-count' && numberDomain === 'integer') {
                expect(() => extractConfig(VolumeRectangularPrismGeneratorSchema, labels)).toThrow();
                continue;
            }
            for (let seed = 0; seed < 10; seed++) {
                setSeed(seed);
                expect(extractConfig(VolumeRectangularPrismGeneratorSchema, labels).config.quantityProfile).toMatchObject({relationProfile, numberDomain});
            }
        }
    });
    it('keeps direct mathematical profile selection independent of learner Ability', () => {
        for (const [relations] of prismRelationProfiles) {
            const labels = [...commonLabels, Scope.FractionNumbers, ...relations];
            setSeed(912); const first = generateWithLabels(new VolumeRectangularPrismGenerator(), [...labels, Ability.ProcedureExecution]);
            setSeed(912); expect(generateWithLabels(new VolumeRectangularPrismGenerator(), [...labels, Ability.Formalization, Ability.TextualReception])).toEqual(first);
        }
        expect(extractConfig(VolumeRectangularPrismGeneratorSchema, [...prismQuantityProfiles[0]!.labels]).config.quantityProfile).toBeDefined();
    });
    it('retains the formula-versus-packing evidence boundary', () => {
        for (const view of [formulaExecution, formulaStory]) {
            const base = [...commonLabels, Scope.FractionNumbers, Area.Equation, Ability.ProcedureExecution,
                ...(view === formulaStory ? [Ability.TextualReception] : [])];
            expect(plan([...base, Scope.ThreeOperands], view).supported).toBe(true);
            expect(plan([...base, Area.MeasuringVolume, Scope.CubeScale], view).supported).toBe(false);
            expect(plan([...base, Scope.CubeScale, Scope.ThreeOperands], view).supported).toBe(false);
        }
    });
});
