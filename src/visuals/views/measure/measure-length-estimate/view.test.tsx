import {createElement, type ComponentType} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {afterAll, beforeAll, describe, expect, it, vi} from 'vitest';
import {Scope} from 'edugraph-ts';
import {extractConfig} from '../../../../lib/utils.ts';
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
    it('proves positive integer inputs and results across every scale and reference without claiming a loose range', () => {
        expect(spec.generalLabels).toEqual(expect.arrayContaining([
            Scope.IntegerNumbers, Scope.NumbersWithoutNegatives, Scope.NumbersWithoutZero
        ]));
        expect(spec.generalLabels.some(label => /Numbers(?:Smaller|Larger)/.test(label))).toBe(false);
        const estimates = new Set<number>();
        let cases = 0;
        for (const scale of scales) for (const referenceSize of ['small', 'large'] as const)
            for (const referenceVariant of [0, 1, 2, 3] as const) for (const estimateVariant of [0, 1, 2] as const) {
                const config = extractConfig(MeasureLengthEstimateViewSchema, [scale]).config;
                const render = (isSolutionView: boolean) => {
                    const payload: Payload = {viewId: spec.viewId, targetLabels: [scale], seed: 17, isSolutionView,
                        problem: {type: 'measurement', data: {referenceSize, referenceVariant, estimateVariant}, labels: []},
                        preparedView: {version: 1, viewId: spec.viewId, planHash: 'contract', variantHash: 'contract',
                            config, labels: [scale], randomState: 17}};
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
                estimates.add(value);
                cases++;
            }
        expect(cases).toBe(120);
        expect(Math.min(...estimates)).toBe(1);
        expect(Math.max(...estimates)).toBe(36);
    });
});
