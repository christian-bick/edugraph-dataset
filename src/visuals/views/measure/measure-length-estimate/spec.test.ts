import {Scope} from 'edugraph-ts';
import {describe, expect, it} from 'vitest';
import {capabilitySatisfies, DISTANCE_SCALE_LABELS, resolveDistanceScale} from '../../../../lib/ontology.ts';
import {getRandomState, setSeed} from '../../../../lib/random.ts';
import {normalizeSchemaChoices, resolveSchemaChoices, validateSchemaChoiceContracts} from '../../../../lib/schema-choices.ts';
import {extractConfig} from '../../../../lib/utils.ts';
import {estimateScaleChoices, resolveEstimateScale} from './scale-profile.ts';
import {MeasureLengthEstimateViewSchema} from './spec.ts';

describe('length-estimation range capabilities', () => {
    it('preserves every existing unit choice, default draw and random continuation', () => {
        const previousSchema = {scale: [DISTANCE_SCALE_LABELS, resolveDistanceScale]} as const;
        for (const request of [[], ...DISTANCE_SCALE_LABELS.map(label => [label])]) {
            for (let seed = 0; seed < 120; seed++) {
                setSeed(seed);
                const previous = extractConfig(previousSchema, request);
                const previousState = getRandomState();
                setSeed(seed);
                const current = extractConfig(MeasureLengthEstimateViewSchema, request);
                expect(current.config).toEqual(previous.config);
                expect(getRandomState()).toBe(previousState);
                const choice = estimateScaleChoices.find(([scale]) => scale === current.config.scale!.label)!;
                expect(new Set(current.resolvedLabels)).toEqual(new Set(choice));
            }
        }
    });

    it('preserves the five equal-weight planned unit alternatives and their order', () => {
        const previousSchema = {scale: [DISTANCE_SCALE_LABELS, resolveDistanceScale]} as const;
        validateSchemaChoiceContracts(MeasureLengthEstimateViewSchema);
        const oldChoices = normalizeSchemaChoices(previousSchema, [], 'view')[0].alternatives;
        const newChoices = normalizeSchemaChoices(MeasureLengthEstimateViewSchema, [], 'view')[0].alternatives;
        expect(newChoices.map(choice => choice.labels.filter(label => DISTANCE_SCALE_LABELS.includes(label as never))))
            .toEqual(oldChoices.map(choice => choice.labels));
        expect(newChoices.map(choice => choice.weight)).toEqual(oldChoices.map(choice => choice.weight));
        for (let index = 0; index < newChoices.length; index++) {
            expect(resolveSchemaChoices(MeasureLengthEstimateViewSchema, [], {scale: newChoices[index].labels}).config)
                .toEqual(resolveSchemaChoices(previousSchema, [], {scale: oldChoices[index].labels}).config);
        }
    });

    it('accepts broader requested bounds only when the complete unit table fits', () => {
        for (const [scale, requiredBound] of estimateScaleChoices) {
            for (const requestedBound of [Scope.NumbersSmaller10, Scope.NumbersSmaller20, Scope.NumbersSmaller100]) {
                const request = [scale, requestedBound];
                const choices = normalizeSchemaChoices(MeasureLengthEstimateViewSchema, request, 'view')[0].alternatives;
                if (!capabilitySatisfies(requiredBound, requestedBound)) {
                    expect(choices).toEqual([]);
                    expect(() => extractConfig(MeasureLengthEstimateViewSchema, request)).toThrow();
                    continue;
                }
                expect(choices).toHaveLength(1);
                const direct = extractConfig(MeasureLengthEstimateViewSchema, request);
                const planned = resolveSchemaChoices(MeasureLengthEstimateViewSchema, request, {scale: choices[0].labels});
                expect(direct.config).toEqual(planned.config);
                expect(new Set(direct.resolvedLabels)).toEqual(new Set([scale, requiredBound]));
                expect(new Set(planned.resolvedLabels)).toEqual(new Set([scale, requiredBound]));
            }
        }
    });

    it('rejects ambiguous units and leaves incomplete bundles for schema completion', () => {
        expect(resolveEstimateScale([])).toBeUndefined();
        expect(resolveEstimateScale([Scope.MeterScale])).toBeUndefined();
        expect(() => resolveEstimateScale([Scope.MeterScale, Scope.InchScale, Scope.NumbersSmaller20])).toThrow();
    });
});
