import {Ability, Area, Scope} from 'edugraph-ts';
import {afterEach, describe, expect, it, vi} from 'vitest';
import * as entropy from '../../../lib/random.ts';
import {extractConfig, extractSchemaLabels, generateWithLabels} from '../../../lib/utils.ts';
import {matchTarget} from '../../../lib/matching.ts';
import {enumerateDependencyAuditSelections} from '../../../lib/label-dependency-audit.ts';
import {resolveDependencyAuditAnnotation} from '../../../lib/label-dependency-annotation-resolution.ts';
import {hasStaticResolution} from '../../../lib/static-resolvers.ts';
import {generatePlannedDraw, resolvePlannedConfigurations} from '../../../lib/planned-generation.ts';
import {finalizeAnnotationLabels} from '../../../lib/final-annotations.ts';
import {formatMeasurementValue} from '../../../visuals/views/data/helpers.ts';
import {formatFractionValue} from '../../../visuals/views/data/measurement-line-plot-problems/helpers.ts';
import {MeasurementLinePlotViewSchema, spec as dataViewSpec} from '../../../visuals/views/data/measurement-line-plot/spec.ts';
import {MeasurementLinePlotArithmeticViewSchema, spec as extremaViewSpec} from '../../../visuals/views/data/measurement-line-plot-arithmetic/spec.ts';
import {MeasurementLinePlotProblemsViewSchema, spec as problemViewSpec} from '../../../visuals/views/data/measurement-line-plot-problems/spec.ts';
import type {AnyGeneratorSpec} from '../../../types/generator-spec.ts';
import type {ProblemGenerator} from '../../../types/ml-engine.ts';
import type {ConfigSchema} from '../../../types/schema.ts';
import type {AnyViewSpec} from '../../../types/view-spec.ts';
import {MeasurementDataGenerator} from './generator.ts';
import {MeasurementDataGeneratorSchema, spec as dataSpec} from './spec.ts';
import {MeasurementExtremaGenerator} from '../measurement-extrema/generator.ts';
import {MeasurementExtremaGeneratorSchema, spec as extremaSpec} from '../measurement-extrema/spec.ts';
import {MeasurementLinePlotProblemsGenerator} from '../measurement-line-plot-problems/generator.ts';
import {MeasurementLinePlotProblemsGeneratorSchema, spec as problemSpec} from '../measurement-line-plot-problems/spec.ts';

const kinds = [Scope.IntegerNumbers, Scope.FractionNumbers, Scope.HalfFractions, Scope.QuarterFractions, Scope.EighthFractions];
const units = [Scope.CentimeterScale, Scope.InchScale];
const operations = [Area.Addition, Area.Subtraction, Area.Multiplication, Area.Division];
const modules: {
    name: string; generator: ProblemGenerator; schema: ConfigSchema; spec: AnyGeneratorSpec;
    viewSchema: ConfigSchema; viewSpec: AnyViewSpec; problemType: string; requests: string[][];
}[] = [
    {name: 'measurement-data', generator: new MeasurementDataGenerator(), schema: MeasurementDataGeneratorSchema,
        spec: dataSpec, viewSchema: MeasurementLinePlotViewSchema, viewSpec: dataViewSpec, problemType: 'MeasurementDataProblem',
        requests: kinds.flatMap(kind => units.flatMap(unit => (kind === Scope.IntegerNumbers ? [false] : [false, true])
            .map(frame => [kind, unit, ...(frame ? [Scope.SingleFrameOfReference] : [])])))},
    {name: 'measurement-extrema', generator: new MeasurementExtremaGenerator(), schema: MeasurementExtremaGeneratorSchema,
        spec: extremaSpec, viewSchema: MeasurementLinePlotArithmeticViewSchema, viewSpec: extremaViewSpec, problemType: 'MeasurementExtremaProblem',
        requests: operations.slice(0, 2).flatMap(operation => units.map(unit => [operation, unit]))},
    {name: 'measurement-line-plot-problems', generator: new MeasurementLinePlotProblemsGenerator(), schema: MeasurementLinePlotProblemsGeneratorSchema,
        spec: problemSpec, viewSchema: MeasurementLinePlotProblemsViewSchema, viewSpec: problemViewSpec, problemType: 'MeasurementLinePlotFractionProblem',
        requests: kinds.slice(2).flatMap(kind => operations.map(operation => [kind, operation, Ability.TextualReception]))}
];

const hasMixedValue = (values: readonly number[]) => values.some(value => value > 1 && !Number.isInteger(value));
const mixedGlyph = /^[1-9]\d*[⅛¼⅜½⅝¾⅞]$/;

afterEach(() => vi.restoreAllMocks());

describe('measurement mixed-number annotation ownership and preservation', () => {
    it.each(modules)('$name enriches every supported configuration without changing matching, config, mathematics or entropy', module => {
        const baselineSpec = {...module.spec, inferredLabels: undefined};
        const generatorInfo = (spec: AnyGeneratorSpec) => ({generatorId: module.name, schema: module.schema, spec,
            generalLabels: spec.generalLabels, labels: [...spec.generalLabels, ...extractSchemaLabels(module.schema)],
            problemType: module.problemType});
        const viewInfo = {viewId: module.viewSpec.viewId, schema: module.viewSchema, spec: module.viewSpec,
            generalLabels: module.viewSpec.generalLabels,
            supportedLabels: [...module.viewSpec.generalLabels, ...extractSchemaLabels(module.viewSchema)], problemType: module.problemType};
        expect(generatorInfo(module.spec).labels).not.toContain(Scope.MixedNumbers);
        for (const [index, labels] of module.requests.entries()) {
            const expectedMixed = !labels.includes(Scope.IntegerNumbers);
            const target = {id: `mixed-preservation-${index}`, labels};
            const baselineMatch = matchTarget(target, generatorInfo(baselineSpec), viewInfo);
            const enrichedMatch = matchTarget(target, generatorInfo(module.spec), viewInfo);
            expect(enrichedMatch).toEqual(baselineMatch);
            expect(enrichedMatch.matched).toBe(true);
            expect(matchTarget({...target, labels: [...labels, Scope.MixedNumbers]}, generatorInfo(module.spec), viewInfo))
                .toMatchObject({matched: false, reason: 'unsupported-label', label: Scope.MixedNumbers});
            if (!enrichedMatch.matched) throw Error('Expected supported unchanged plan.');
            const plan = enrichedMatch.plan;
            const originalPlan = structuredClone(plan);
            const auditSelections = enumerateDependencyAuditSelections(plan);
            expect(auditSelections.status).toBe('complete');
            for (const [selectionIndex, selection] of auditSelections.selections.entries()) {
                entropy.setSeed(812);
                const audited = resolveDependencyAuditAnnotation({id: target.id + ':' + selectionIndex, plan, selection,
                    generator: {spec: module.spec, schema: module.schema}, view: {spec: module.viewSpec, schema: module.viewSchema}});
                expect(audited.annotationResolution.status).toBe('exhaustive');
                expect(audited.labels.includes(Scope.MixedNumbers)).toBe(expectedMixed);
                expect(entropy.getRandomState()).toBe(812);
            }
            for (const seed of [0, 17, 91]) {
                entropy.setSeed(seed);
                const original = extractConfig(module.schema, labels, {spec: baselineSpec, owner: 'generator'});
                const resolutionState = entropy.getRandomState();
                entropy.setSeed(seed);
                const annotated = extractConfig(module.schema, labels, {spec: module.spec, owner: 'generator'});
                expect(annotated.config).toEqual(original.config);
                expect(entropy.getRandomState()).toBe(resolutionState);
                expect(annotated.resolvedLabels.includes(Scope.MixedNumbers)).toBe(expectedMixed);
                expect(annotated.resolvedLabels.filter(label => label !== Scope.MixedNumbers)).toEqual(original.resolvedLabels);
                entropy.setSeed(seed);
                const plainDirect = generateWithLabels(module.generator, labels, baselineSpec)!;
                const directState = entropy.getRandomState();
                entropy.setSeed(seed);
                const enrichedDirect = generateWithLabels(module.generator, labels, module.spec)!;
                expect(enrichedDirect.data).toEqual(plainDirect.data);
                expect(entropy.getRandomState()).toBe(directState);
                expect(enrichedDirect.labels).toEqual(annotated.resolvedLabels);

                const input = {generator: module.generator, generatorSchema: module.schema, viewSchema: module.viewSchema,
                    viewSpec: module.viewSpec, plan, sampleKey: `${target.id}#${module.name}#${module.viewSpec.viewId}#train#question#inst:0`,
                    attempt: 1, seed};
                const plainConfig = resolvePlannedConfigurations({...input, generatorSpec: baselineSpec});
                const enrichedConfig = resolvePlannedConfigurations({...input, generatorSpec: module.spec});
                expect(enrichedConfig.generatorConfig).toEqual(plainConfig.generatorConfig);
                expect(enrichedConfig.generatorRandomState).toBe(plainConfig.generatorRandomState);
                const plain = generatePlannedDraw({...input, generatorSpec: baselineSpec});
                const plannedState = entropy.getRandomState();
                const enriched = generatePlannedDraw({...input, generatorSpec: module.spec});
                expect(enriched.stub?.data).toEqual(plain.stub?.data);
                expect(enriched.view).toEqual(plain.view);
                expect(enriched.replay).toEqual(plain.replay);
                expect(entropy.getRandomState()).toBe(plannedState);
                expect(enriched.labels).toEqual(finalizeAnnotationLabels([
                    ...plain.labels, ...(expectedMixed ? [Scope.MixedNumbers] : [])
                ]));
                expect(generatePlannedDraw({...input, generatorSpec: module.spec, replay: plain.replay})).toEqual(enriched);
            }
            expect(plan).toEqual(originalPlan);
        }
    });

    it('proves the unit resolver singleton for every explicit unit and default fraction context without entropy', () => {
        const resolver = MeasurementDataGeneratorSchema.unitScale[1];
        expect(hasStaticResolution(resolver)).toBe(true);
        for (const context of [[], ...kinds.map(kind => [kind]), [Scope.MixedNumbers]]) {
            for (const unit of [undefined, ...units]) {
                entropy.setSeed(493);
                const labels = [...context, ...(unit ? [unit] : [])];
                const expected = unit === Scope.InchScale ? 'in' : unit === Scope.CentimeterScale ? 'cm'
                    : context.includes(Scope.FractionNumbers) ? 'in' : 'cm';
                expect(resolver(labels)).toBe(expected);
                expect(entropy.getRandomState()).toBe(493);
            }
            expect(() => resolver([...context, ...units])).toThrow('Ambiguous exact label mapping');
        }
        // Missing target-unit requests still use the same schema fallback as direct resolution.
        for (const kind of kinds) {
            entropy.setSeed(493);
            expect(extractConfig(MeasurementDataGeneratorSchema, [kind], {spec: dataSpec, owner: 'generator'}).config.unitScale)
                .toBe(kind === Scope.FractionNumbers ? 'in' : 'cm');
        }
    });

    it('keeps denominator claims and raw broad routing labels until final annotation projection', () => {
        const broad = extractConfig(MeasurementDataGeneratorSchema, [Scope.FractionNumbers], {spec: dataSpec, owner: 'generator'});
        expect(broad.config).toMatchObject({numberKind: 'fraction', unitScale: 'in'});
        expect(broad.resolvedLabels).toEqual(expect.arrayContaining([Scope.FractionNumbers, Scope.MixedNumbers]));
        expect(finalizeAnnotationLabels(broad.resolvedLabels)).not.toContain(Scope.FractionNumbers);
        for (const denominator of kinds.slice(2)) {
            const resolved = extractConfig(MeasurementLinePlotProblemsGeneratorSchema, [denominator, Area.Addition],
                {spec: problemSpec, owner: 'generator'});
            expect(finalizeAnnotationLabels(resolved.resolvedLabels)).toEqual(expect.arrayContaining([denominator, Scope.MixedNumbers]));
        }
    });
});

/** Feed every witness-controlling discrete draw; later draws cannot remove a guaranteed observation. */
function supplyDraws(prefix: readonly number[], tail = 0): void {
    let index = 0;
    vi.spyOn(entropy, 'random').mockImplementation(() => prefix[index++] ?? tail);
}
const bin = (index: number, count: number) => (index + 0.5) / count;

describe('universal mixed-number witnesses in measurement configurations', () => {
    it('exhausts the half, quarter and eighth witness choices for every data profile and unit', () => {
        const generator = new MeasurementDataGenerator();
        const profiles = [
            {numberKind: 'half', useSingleFrame: false, firstCount: 6, secondCount: 7},
            {numberKind: 'quarter', useSingleFrame: false, firstCount: 6, secondCount: 6},
            {numberKind: 'eighth', useSingleFrame: false, firstCount: 2, secondCount: 10},
            {numberKind: 'fraction', useSingleFrame: false, firstCount: 6, secondCount: 6},
            {numberKind: 'fraction', useSingleFrame: true, firstCount: 2, secondCount: 10}
        ] as const;
        for (const profile of profiles) for (const unitScale of ['cm', 'in'] as const) {
            const frames = profile.numberKind === 'fraction' ? [profile.useSingleFrame] : [false, true];
            for (const useSingleFrame of frames) for (let first = 0; first < profile.firstCount; first++) {
                for (let second = 0; second < profile.secondCount; second++) for (const tail of [0, 1 - Number.EPSILON]) {
                    supplyDraws([bin(first, profile.firstCount), bin(second, profile.secondCount)], tail);
                    const data = generator.generate({numberKind: profile.numberKind, unitScale, useSingleFrame}).data;
                    const values = data.observations.map(({value}) => value);
                    expect(hasMixedValue(values)).toBe(true);
                    expect(values.map(value => formatMeasurementValue(value, unitScale)).some(value => mixedGlyph.test(value))).toBe(true);
                    vi.restoreAllMocks();
                }
            }
        }
    });

    it('exhausts the extrema start/interior choices for both operations and units', () => {
        const generator = new MeasurementExtremaGenerator();
        for (const operation of ['addition', 'subtraction'] as const) for (const unitScale of ['cm', 'in'] as const) {
            for (let start = 0; start < 2; start++) for (let interior = 0; interior < 10; interior++) {
                supplyDraws([bin(start, 2), bin(interior, 10)]);
                const data = generator.generate({operation, unitScale}).data;
                expect(hasMixedValue(data.observations.map(({value}) => value))).toBe(true);
                expect(mixedGlyph.test(formatMeasurementValue(data.extremaRelation.answer, unitScale))).toBe(true);
                vi.restoreAllMocks();
            }
        }
    });

    it('exhausts the arithmetic witness choices for all three line-plot denominators', () => {
        const generator = new MeasurementLinePlotProblemsGenerator();
        for (const denominator of [2, 4, 8] as const) {
            // Addition's consecutive least values, subtraction's d+1, and multiplication's odd mode
            // are fixed before arbitrary other observations and a permutation of the same values.
            for (const [operation, choices] of [
                ['addition', 2 * denominator - 1], ['subtraction', denominator - 1], ['multiplication', denominator]
            ] as const) for (let choice = 0; choice < choices; choice++) for (const tail of [0, 1 - Number.EPSILON]) {
                supplyDraws([bin(choice, choices)], tail);
                const data = generator.generate({operation, denominator}).data;
                expect(hasMixedValue(data.observationNumerators.map(value => value / denominator))).toBe(true);
                expect(data.observationNumerators.map(value => formatFractionValue(value, denominator)).some(value => mixedGlyph.test(value))).toBe(true);
                vi.restoreAllMocks();
            }
        }
    });

    it('exhausts every admissible equal-share observation multiset, rather than sampling division seeds', () => {
        const generator = new MeasurementLinePlotProblemsGenerator();
        for (const denominator of [2, 4, 8] as const) {
            const domain: number[][] = [];
            // Independent finite contract: five beakers from one to three cups, a unique repeated
            // mode of two or three, and an odd numerator for the equal share in the selected unit.
            for (let a = denominator; a <= 3 * denominator; a++) for (let b = a; b <= 3 * denominator; b++) {
                for (let c = b; c <= 3 * denominator; c++) for (let d = c; d <= 3 * denominator; d++) {
                    for (let e = d; e <= 3 * denominator; e++) {
                        const values = [a, b, c, d, e], total = a + b + c + d + e;
                        const frequencies = [...new Set(values)].map(value => values.filter(item => item === value).length).sort((x, y) => y - x);
                        if (total % 5 === 0 && (total / 5) % 2 === 1 && frequencies.length >= 3
                            && frequencies[0]! <= 3 && frequencies[0]! > frequencies[1]!) domain.push(values);
                    }
                }
            }
            expect(domain.length).toBeGreaterThan(0);
            const generated = new Set<string>();
            for (let choice = 0; choice < domain.length; choice++) {
                supplyDraws([bin(choice, domain.length)]);
                const data = generator.generate({operation: 'division', denominator}).data;
                expect(hasMixedValue(data.observationNumerators.map(value => value / denominator))).toBe(true);
                expect(data.observationNumerators.map(value => formatFractionValue(value, denominator)).some(value => mixedGlyph.test(value))).toBe(true);
                generated.add([...data.observationNumerators].sort((a, b) => a - b).join(','));
                vi.restoreAllMocks();
            }
            expect(generated).toEqual(new Set(domain.map(values => values.join(','))));
        }
    });
});
