import {createElement, type ComponentType} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {afterAll, beforeAll, describe, expect, it, vi} from 'vitest';
import {Scope} from 'edugraph-ts';
import {extractConfig} from '../../../../lib/utils.ts';
import {resolveRangeFromLabels} from '../../../../lib/ontology.ts';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {MeasureLengthEstimateViewSchema, spec} from './spec.ts';

type Payload = ViewRenderPayload<'measure-length-estimate'>;
let View: ComponentType<{payload: Payload}>;
beforeAll(async () => {
    vi.stubGlobal('window', {});
    View = (await import('./view.tsx')).MeasureLengthEstimate;
});
afterAll(() => vi.unstubAllGlobals());

const scales = [Scope.CentimeterScale, Scope.MeterScale, Scope.InchScale, Scope.FootScale, Scope.SegmentScale];
const answer = (markup: string) => /font-mono[^\"]*\">([^<]*)<\/div>/.exec(markup)?.[1];

describe('length-estimation numeric annotation contract', () => {
    it('proves the ordinary unit-table bounds over every reference and estimate', () => {
        expect(spec.generalLabels).toEqual(expect.arrayContaining([
            Scope.IntegerNumbers, Scope.NumbersWithoutNegatives, Scope.NumbersWithoutZero
        ]));
        expect(spec.generalLabels.some(label => /Numbers(?:Smaller|Larger)/.test(label))).toBe(false);
        const estimates = new Set<number>();
        const maxima = new Map<string, number>();
        let cases = 0;
        for (const scale of scales) for (const referenceSize of ['small', 'large'] as const)
            for (const referenceVariant of [0, 1, 2, 3] as const) for (const estimateVariant of [0, 1, 2] as const) {
                const {config, resolvedLabels} = extractConfig(MeasureLengthEstimateViewSchema, [scale]);
                const range = resolveRangeFromLabels(resolvedLabels);
                const render = (isSolutionView: boolean) => {
                    const payload: Payload = {viewId: spec.viewId, targetLabels: [scale], seed: 17, isSolutionView,
                        problem: {type: 'measurement', data: {referenceSize, referenceVariant, estimateVariant}, labels: []},
                        preparedView: {version: 1, viewId: spec.viewId, planHash: 'contract', variantHash: 'contract',
                            config, labels: resolvedLabels, randomState: 17}};
                    return renderToStaticMarkup(createElement(View, {payload}));
                };
                const question = render(false), solution = render(true);
                expect(question).toContain('Use a familiar 1 ');
                expect(answer(question)).toBe('');
                const result = answer(solution);
                expect(result).toMatch(/^\d+ (?:cm|m|in|ft|segments)$/);
                const value = Number(result!.split(' ')[0]);
                expect(Number.isInteger(value)).toBe(true);
                expect(value).toBeGreaterThan(0);
                expect(value).toBeLessThanOrEqual(range.max);
                expect(range.min).toBe(0); // The assessed 1-unit reference excludes every positive lower descriptor.
                expect(range.max).toBeLessThan(Number.MAX_SAFE_INTEGER);
                estimates.add(value);
                maxima.set(scale, Math.max(maxima.get(scale) ?? 0, value));
                cases++;
            }
        expect(cases).toBe(120);
        expect(Math.min(...estimates)).toBe(1);
        expect(Math.max(...estimates)).toBe(36);
        expect([...maxima.values()]).toEqual([36, 10, 14, 30, 15]);
        // Each declared upper is the tightest supported guarantee for its complete table,
        // not a per-instance canonical claim about one randomly selected estimate.
        expect([...maxima].map(([scale, maximum]) => {
            const {resolvedLabels} = extractConfig(MeasureLengthEstimateViewSchema, [scale]);
            const upper = resolveRangeFromLabels(resolvedLabels).max;
            const previousUpper = upper === 100 ? 20 : upper === 20 ? 10 : 5;
            return maximum > previousUpper;
        })).toEqual([true, true, true, true, true]);
    });
});
