import {Ability, Area, Scope} from 'edugraph-ts';
import {describe, expect, it, vi} from 'vitest';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import * as rng from '../../../lib/random.ts';
import {spec as positioningSpec} from '../../../visuals/views/numbers/numbers-rational-line-positioning/spec.ts';
import {spec as readingSpec} from '../../../visuals/views/numbers/numbers-rational-line-reading/spec.ts';
import {RationalLinePositioningBody, RationalLineReadingBody} from '../../../visuals/views/numbers/rational-numberline-view.tsx';
import {normalizeSchemaChoices} from '../../../lib/schema-choices.ts';
import {planModelCompatibility} from '../../../lib/model-compatibility.ts';
import {generatePlannedDraw} from '../../../lib/planned-generation.ts';
import {setSeed} from '../../../lib/random.ts';
import {extractConfig, findSchemaFallbackContractIssues, generateWithLabels} from '../../../lib/utils.ts';
import {rationalLineProfiles} from './profiles.ts';
import {requiredNumberLabels, type RequiredNumberQuantity} from '../../../lib/fraction-claims.ts';
import {finalizeAnnotationLabels} from '../../../lib/final-annotations.ts';
import type {SignedRationalNotation} from '../../../types/problems.ts';
import {implementationTodos, spec as activeRationalLineSource} from '../../../spec/ccss/grade-06.ts';
import {RationalNumberlineValuesGenerator} from './generator.ts';
import {RationalNumberlineValuesGeneratorSchema, spec} from './spec.ts';

const forms = [
    [Area.NumerationWithIntegers, Scope.IntegerNumbers],
    [Area.NumerationWithFractions, Scope.FractionNumbers, Scope.ProperFractions],
    [Area.NumerationWithDecimals, Scope.DecimalNumbers]
];

describe('numberline mathematical capabilities and complete correlated numeric forms', () => {
    it('exposes a proper step in both projections/modes for every fraction-axis configuration', () => {
        const random = vi.spyOn(rng, 'random');
        try {
            for (const signDomain of ['signed', 'nonnegative'] as const) {
                for (const denominator of [2, 3, 4, 6, 8]) {
                    for (let radius = 2; radius <= 5; radius++) {
                        const group = rationalLineProfiles.find(({value, rows}) => value.numberKind === 'fraction'
                            && value.signDomain === signDomain && rows.some(row => row.denominator === denominator && row.radius === radius))!;
                        const index = group.rows.findIndex(row => row.denominator === denominator && row.radius === radius);
                        const total = group.rows.reduce((sum, row) => sum + row.weight, 0);
                        const before = group.rows.slice(0, index).reduce((sum, row) => sum + row.weight, 0);
                        random.mockReturnValueOnce((before + group.rows[index]!.weight / 2) / total);
                        const data = new RationalNumberlineValuesGenerator().generate({numberProfile: group.value}).data;
                        expect(data.axis.step).toEqual({numerator: 1, denominator});
                        for (const body of [RationalLineReadingBody, RationalLinePositioningBody]) {
                            for (const isSolutionView of [false, true]) for (const seed of [0, 1]) {
                                const html = renderToStaticMarkup(React.createElement(body, {data, isSolutionView, seed}))
                                    .replace(/<!--.*?-->/g, '');
                                expect(html).toContain(`Step: 1/${denominator}`);
                            }
                        }
                    }
                }
            }
        } finally {random.mockRestore();}
    });
    it('owns the zero-containing axis and selected numeration/form/sign claims with complete fallback bundles', () => {
        expect(spec.generalLabels).toEqual([Scope.NumbersWithZero]);
        expect(Object.keys(RationalNumberlineValuesGeneratorSchema)).toEqual(['numberProfile']);
        expect(findSchemaFallbackContractIssues(RationalNumberlineValuesGeneratorSchema)).toEqual([]);
        expect(() => extractConfig(RationalNumberlineValuesGeneratorSchema,
            [Scope.NumbersWithNegatives, Scope.NumbersWithoutNegatives])).toThrow();
    });

    it.each(forms)('resolves complete form bundle %s/%s with its complete number evidence', (...form) => {
        const numberKind = form.includes(Scope.IntegerNumbers) ? 'integer' : form.includes(Scope.FractionNumbers) ? 'fraction' : 'decimal';
        for (const sign of [Scope.NumbersWithoutNegatives, Scope.NumbersWithNegatives]) {
            const labels = [...form, sign];
            const resolved = extractConfig(RationalNumberlineValuesGeneratorSchema, labels);
            expect(resolved.config.numberProfile).toMatchObject({numberKind, signDomain: sign === Scope.NumbersWithNegatives ? 'signed' : 'nonnegative'});
            expect(resolved.resolvedLabels).toEqual(expect.arrayContaining([...labels,
                resolved.config.numberProfile!.upper === 5 ? Scope.NumbersSmaller5 : resolved.config.numberProfile!.upper === 10 ? Scope.NumbersSmaller10 : Scope.NumbersSmaller20]));
            expect(generateWithLabels(new RationalNumberlineValuesGenerator(), labels)!.data.kind).toBe('rational-numberline-values');
        }
    });

    it('resolves every singleton form fallback to its complete truthful conjunction', () => {
        for (const form of forms) for (const label of form) {
            const resolved = extractConfig(RationalNumberlineValuesGeneratorSchema, [label, Scope.NumbersWithoutNegatives]);
            expect(resolved.resolvedLabels).toEqual(expect.arrayContaining([...form, Scope.NumbersWithoutNegatives,
                resolved.config.numberProfile!.upper === 5 ? Scope.NumbersSmaller5 : resolved.config.numberProfile!.upper === 10 ? Scope.NumbersSmaller10 : Scope.NumbersSmaller20]));
        }
    });

    it('uses the marked value for unit-fraction requests on a supplied rational scale', () => {
        const requested = [Area.NumerationWithFractions, Scope.Numberline, Scope.NumbersWithoutNegatives, Scope.UnitFractions, Ability.VisualArticulation];
        const alternatives = normalizeSchemaChoices(RationalNumberlineValuesGeneratorSchema, requested, 'generator')[0]!.alternatives;
        expect(alternatives.length).toBeGreaterThan(0);
        for (const {labels} of alternatives) {
            const group = rationalLineProfiles.find(group => group.labels.length === labels.length
                && group.labels.every(label => labels.includes(label)))!;
            expect(group.value.signDomain).toBe('nonnegative');
            expect(group.rows.every(row => row.point === 1)).toBe(true);
        }
    });

    it('executes authoritative production plans for all twelve actual authored Grade6 targets', () => {
        const targets = [...activeRationalLineSource, ...implementationTodos].filter(target =>
            target.id.startsWith('6.NS.C.6c-rational-numberline-positioning~') || target.id.startsWith('6.NS.C.6c-rational-numberline-reading~'));
        expect(targets).toHaveLength(12);
        expect(targets.every(target => [Scope.NumbersWithNegatives, Scope.NumbersWithoutNegatives]
            .filter(label => target.labels.includes(label)).length === 1)).toBe(true);
        for (const target of targets) {
            const originalLabels = [...target.labels];
            const positioning = target.labels.includes(Ability.VisualArticulation);
            const viewSpec = positioning ? positioningSpec : readingSpec;
            const viewId = viewSpec.viewId;
            const result = planModelCompatibility(target,
                {generatorId: spec.generatorId, generalLabels: spec.generalLabels, schema: RationalNumberlineValuesGeneratorSchema, spec},
                {viewId, generalLabels: viewSpec.generalLabels, schema: {}, spec: viewSpec});
            expect(result.supported).toBe(true);
            if (!result.supported) throw new Error(result.reason);
            for (let seed = 0; seed < 8; seed++) {
                const draw = generatePlannedDraw({generator: new RationalNumberlineValuesGenerator(), viewSchema: {}, plan: result.plan,
                    sampleKey: `${target.id}#${spec.generatorId}#${viewId}#train#question#inst:0`, seed, attempt: 1});
                expect(draw.stub!.data.kind).toBe('rational-numberline-values');
                const maximum = draw.stub!.data.axis.maximum;
                const bound = maximum.numerator / maximum.denominator;
                if (target.labels.includes(Scope.FractionNumbers)) {
                    expect(draw.stub!.labels).toEqual(expect.arrayContaining([Scope.FractionNumbers, Scope.ProperFractions]));
                    expect(draw.labels).not.toContain(Scope.FractionNumbers);
                }
                const number = (notation: SignedRationalNotation): RequiredNumberQuantity => notation.kind === 'integer'
                    ? {form: 'integer', value: Number(notation.numeral)} : notation.kind === 'decimal'
                        ? {form: 'decimal', decimalPlaces: notation.scale, scaledInteger: notation.coefficient}
                        : {form: 'fraction', numerator: notation.numerator, denominator: notation.denominator};
                const math = draw.stub!.data;
                expect(draw.labels).toEqual(finalizeAnnotationLabels([...target.labels, ...viewSpec.generalLabels, Scope.NumbersWithZero,
                    bound <= 5 ? Scope.NumbersSmaller5 : bound <= 10 ? Scope.NumbersSmaller10 : Scope.NumbersSmaller20,
                    ...requiredNumberLabels([number(math.axis.stepNotation), number(math.point.notation),
                        number(math.axis.tickNotations[math.point.tickIndex]!)])]));
            }
            expect(target.labels).toEqual(originalLabels);
            expect(result.plan.targetLabels).toEqual([...originalLabels].sort());
        }
    });

    it('keeps canonical math independent of the learner Ability and rejects empty generation configuration', () => {
        for (const form of forms) {
            const labels = [...form, Scope.NumbersWithNegatives];
            setSeed(87);
            const first = generateWithLabels(new RationalNumberlineValuesGenerator(), [...labels, Scope.Numberline, Ability.VisualArticulation]);
            setSeed(87);
            expect(generateWithLabels(new RationalNumberlineValuesGenerator(), [...labels, Scope.Numberline, Ability.VisualReception])).toEqual(first);
        }
        expect(() => new RationalNumberlineValuesGenerator().generate({})).toThrow();
    });
});
