import {Ability, Area, Scope} from 'edugraph-ts/generated';
import {describe, expect, it} from 'vitest';
import {planCompatibility} from '../../../lib/compatibility.ts';
import {generatePlannedDraw} from '../../../lib/planned-generation.ts';
import {normalizeSchemaChoices, resolveSchemaChoices} from '../../../lib/schema-choices.ts';
import {extractConfig, findSchemaFallbackContractIssues, generateWithLabels} from '../../../lib/utils.ts';
import {capabilitySatisfies} from '../../../lib/ontology.ts';
import {setSeed} from '../../../lib/random.ts';
import {CoordinatePointsGenerator} from './generator.ts';
import {CoordinatePointsGeneratorSchema, spec} from './spec.ts';
import {coordinateQuantityProfiles} from './quantity-profiles.ts';

const common = [Area.OrderedCoordinatePair, Scope.CartesianCoordinateSystem];
function plan(labels: readonly string[], viewLabels: readonly string[]) {
    return planCompatibility({identity: {targetId: 'coordinate-regression', generatorId: spec.generatorId, viewId: 'coordinate-regression-view'},
        targetLabels: labels, generatorLabels: spec.generalLabels, viewLabels,
        fields: normalizeSchemaChoices(CoordinatePointsGeneratorSchema, labels, 'generator'), generatorRules: spec.compatibility});
}

describe('coordinate point profile ownership and resolution', () => {
    it('declares every exact finite mathematical profile with explicit native mass', () => {
        expect(spec.generalLabels).toEqual([Area.OrderedCoordinatePair]);
        expect(findSchemaFallbackContractIssues(CoordinatePointsGeneratorSchema)).toEqual([]);
        expect(Object.keys(CoordinatePointsGeneratorSchema)).toEqual(['quantityProfile']);
        for (const partition of coordinateQuantityProfiles) {
            const resolved = resolveSchemaChoices(CoordinatePointsGeneratorSchema, partition.labels, {quantityProfile: partition.labels});
            expect(resolved.config.quantityProfile).toEqual(partition.config);
            expect(new Set(resolved.resolvedLabels)).toEqual(new Set(partition.labels));
        }
    });
    it('preserves all real plotting, reading and quadrant target admissions', () => {
        const cases = [
            ...[Scope.IntegerNumbers, Scope.FractionNumbers, Scope.DecimalNumbers].flatMap(kind =>
                [Scope.NumbersWithoutNegatives, Scope.NumbersWithNegatives].flatMap(sign => [
                    {labels: [...common, Area.PointPlotting, Ability.VisualArticulation, kind, sign],
                        viewLabels: [Area.PointPlotting, Scope.CartesianCoordinateSystem, Ability.VisualArticulation]},
                    {labels: [...common, Ability.VisualReception, kind, sign],
                        viewLabels: [Scope.CartesianCoordinateSystem, Ability.VisualReception]}
                ])),
            {labels: [...common, Area.Quadrants, Area.SignNotation, Scope.RationalNumbers, Ability.Interpretation],
                viewLabels: [Scope.CartesianCoordinateSystem, Ability.Interpretation]}
        ];
        for (const {labels, viewLabels} of cases) {
            const result = plan(labels, viewLabels); expect(result.supported).toBe(true);
            if (!result.supported) throw Error(result.reason);
            for (let seed = 0; seed < 12; seed++) {
                const draw = generatePlannedDraw({generator: new CoordinatePointsGenerator(), viewSchema: {}, plan: result.plan,
                    sampleKey: 'coordinate-regression#coordinate-points#coordinate-regression-view#train#question#inst:0', seed, attempt: 1});
                const data = draw.stub!.data;
                expect(data.kind).toBe('coordinate-points');
                for (const label of labels) expect(draw.labels.some(value => capabilitySatisfies(value, label))).toBe(true);
                if (labels.includes(Scope.IntegerNumbers)) expect(data.axes.x.stepNotation.kind).toBe('integer');
                if (labels.includes(Scope.FractionNumbers)) expect(data.axes.x.stepNotation.kind).toBe('fraction');
                if (labels.includes(Scope.DecimalNumbers)) expect(data.axes.x.stepNotation.kind).toBe('decimal');
                expect(data.points).toHaveLength(labels.includes(Area.Quadrants) ? 7 : 3);
            }
        }
        expect(plan([...common, Scope.NumbersWithoutNegatives, Area.Quadrants], []).supported).toBe(false);
    });
    it('preserves context mass despite different refinement counts and excludes fractional integer witnesses from integer-only targets', () => {
        for (const numberKind of [Scope.IntegerNumbers, Scope.FractionNumbers, Scope.DecimalNumbers]) {
            const labels = [...common, numberKind, Scope.NumbersWithNegatives];
            const result = plan(labels, [Scope.CartesianCoordinateSystem]); expect(result.supported).toBe(true);
            if (!result.supported) throw Error(result.reason);
            const alternatives = result.plan.domains[0]!.alternatives;
            expect(alternatives.reduce((sum, item) => sum + item.weight!, 0)).toBeCloseTo(1, 12);
            if (numberKind === Scope.IntegerNumbers) for (const alternative of alternatives) {
                expect(alternative.labels).not.toContain(Scope.FractionNumbers); expect(alternative.labels).not.toContain(Scope.DecimalNumbers);
            }
        }
    });
    it('applies the same explicit number domain and ordinary default in direct resolution', () => {
        for (const [label, numberKind] of [[Scope.IntegerNumbers, 'integer'], [Scope.FractionNumbers, 'fraction'], [Scope.DecimalNumbers, 'decimal']] as const) {
            for (let seed = 0; seed < 20; seed++) {
                setSeed(seed);
                expect(extractConfig(CoordinatePointsGeneratorSchema, [label, Scope.NumbersWithNegatives]).config.quantityProfile)
                    .toMatchObject({numberKind, signDomain: 'signed', quadrantEvidence: 'ordinary'});
            }
        }
        expect(() => extractConfig(CoordinatePointsGeneratorSchema, [Scope.IntegerNumbers, Scope.NumbersWithoutNegatives, Area.Quadrants])).toThrow();
    });
    it('keeps direct generation independent of learner Ability', () => {
        const labels = [Scope.IntegerNumbers, Scope.RationalNumbers, Scope.NumbersWithNegatives];
        setSeed(61); const first = generateWithLabels(new CoordinatePointsGenerator(), [...labels, Ability.VisualArticulation]);
        setSeed(61); expect(generateWithLabels(new CoordinatePointsGenerator(), [...labels, Ability.VisualReception])).toEqual(first);
        expect(extractConfig(CoordinatePointsGeneratorSchema, [...coordinateQuantityProfiles[0]!.labels]).config.quantityProfile).toBeDefined();
    });
});
