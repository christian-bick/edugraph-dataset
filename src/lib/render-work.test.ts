import {afterEach, describe, expect, it, vi} from 'vitest';
import {initializeRenderWork, measureRenderNavigation, measureRenderSample, recordRenderResource} from './render-work.ts';
import {createWorkCounters} from './work-counters.ts';

afterEach(() => vi.restoreAllMocks());

describe('render work counters', () => {
    it('reports zero work for each phase before any tasks start', () => {
        const counters = createWorkCounters({planning: 1});
        initializeRenderWork(counters);

        expect(counters.snapshot()).toEqual({
            planning: 1,
            'render.preflight.contexts_created': 0,
            'render.preflight.pages_created': 0,
            'render.preflight.navigations': 0,
            'render.preflight.navigation_ms': 0,
            'render.contexts_created': 0,
            'render.pages_created': 0,
            'render.navigations': 0,
            'render.navigation_ms': 0,
            'render.samples_attempted': 0,
            'render.samples_rendered': 0,
            'render.samples_failed': 0,
            'render.sample_ms': 0
        });
    });

    it('distinguishes browser contexts and pages opened by each phase', () => {
        const counters = createWorkCounters();
        recordRenderResource(counters, 'preflight', 'contexts');
        recordRenderResource(counters, 'preflight', 'pages');
        recordRenderResource(counters, 'preflight', 'pages');
        recordRenderResource(counters, 'render', 'pages');

        expect(counters.snapshot()).toEqual({
            'render.preflight.contexts_created': 1,
            'render.preflight.pages_created': 2,
            'render.pages_created': 1
        });
    });

    it('accumulates successful and failed elapsed time in the phase where it occurred', async () => {
        const counters = createWorkCounters();
        vi.spyOn(performance, 'now')
            .mockReturnValueOnce(0).mockReturnValueOnce(7)
            .mockReturnValueOnce(10).mockReturnValueOnce(15)
            .mockReturnValueOnce(25).mockReturnValueOnce(28)
            .mockReturnValueOnce(30).mockReturnValueOnce(34)
            .mockReturnValueOnce(40).mockReturnValueOnce(43);
        const fail = async () => { throw new Error('renderer unavailable'); };

        await measureRenderNavigation(counters, 'preflight', async () => {});
        await measureRenderNavigation(counters, 'render', async () => {});
        await expect(measureRenderNavigation(counters, 'render', fail)).rejects.toThrow('renderer unavailable');
        await measureRenderSample(counters, async () => {});
        await expect(measureRenderSample(counters, fail)).rejects.toThrow('renderer unavailable');

        expect(counters.snapshot()).toEqual({
            'render.preflight.navigations': 1,
            'render.preflight.navigation_ms': 7,
            'render.navigations': 2,
            'render.navigation_ms': 8,
            'render.sample_ms': 7
        });
    });
});
