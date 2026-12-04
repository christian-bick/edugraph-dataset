import type {Browser, Page} from 'playwright';
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import type {RenderPayload} from '../types/ml-engine.ts';
import {DatasetRenderPool} from './dataset-render-pool.ts';
import {RENDER_CONTEXT_OPTIONS} from './render-environment.ts';
import {createWorkCounters} from './work-counters.ts';

const capture = vi.hoisted(() => vi.fn<(page: Page, path: string) => Promise<void>>());
vi.mock('./capture-view.ts', () => ({captureViewScreenshot: capture}));

const baseUrl = 'http://renderer.test:4173';
const view = (viewId: string) => ({viewId, relativePath: `fixture/${viewId}`});

function task(viewId: string, split: string, seed: number) {
    const payload: RenderPayload = {
        problem: {type: 'counting', data: {count: seed}, labels: ['emitted-label']},
        viewId,
        targetLabels: ['target-label'],
        isSolutionView: seed % 2 === 0,
        seed,
        preparedView: {version: 1, viewId, planHash: 'plan', variantHash: 'variant', config: {}, labels: [], randomState: seed}
    };
    return {...view(viewId), sampleKey: `${viewId}#${split}#${seed}`, payload,
        outputPath: `temp/dataset-render-pool-mock/${split}/${viewId}.png`};
}

type MockPage = ReturnType<typeof mockPage>;

interface BrowserFixtureOptions {
    beforeContext?: (index: number) => Promise<void>;
    /** Runs before each new page, numbered across all contexts. */
    beforePage?: (index: number) => Promise<void>;
    beforeNavigation?: (url: string) => Promise<void>;
    /** Emits browser events while a document loads; may return a non-OK HTTP status. */
    onNavigate?: (page: MockPage, url: string) => number | void;
    /** Emits browser events while a sample renders. */
    onRender?: (page: MockPage, payload: RenderPayload) => void;
    /** Makes page.close() reject, leaving the page closed or open. */
    closeRejects?: {leavesClosed: boolean};
    invalidSeed?: number;
    resources?: {ready: boolean; loaded: Promise<void>};
}

/** Browser events as Playwright delivers them to the pool's diagnostics listeners. */
const browserEvent = {
    pageError: (message: string) => ['pageerror', new Error(message)] as const,
    consoleError: (text: string) => ['console', {type: () => 'error', text: () => text}] as const,
    consoleLog: (text: string) => ['console', {type: () => 'log', text: () => text}] as const,
    requestFailed: (url: string, errorText: string) =>
        ['requestfailed', {url: () => url, failure: () => ({errorText})}] as const
};

function mockPage(options: BrowserFixtureOptions) {
    let url = '';
    let styled = false;
    let error = '';
    let closed = false;
    let viewport = {...RENDER_CONTEXT_OPTIONS.viewport};
    const listeners = new Map<string, Array<(event: unknown) => void>>();
    const renderView = vi.fn((payload: RenderPayload) => {
        if (!styled || !url.endsWith(`/fixture/${payload.viewId}/view.html`)) {
            throw new Error('Render started before preparing the requested view.');
        }
        if (payload.seed === options.invalidSeed) error = 'Invalid problem data: fixture failed';
        options.onRender?.(page, payload);
    });
    function runInPage<T>(operation: () => T): T {
        vi.stubGlobal('window', {renderView: url ? renderView : undefined});
        vi.stubGlobal('document', {
            fonts: {status: options.resources?.ready === false ? 'loading' : 'loaded'},
            images: [{complete: options.resources?.ready !== false, naturalWidth: 24}]
        });
        return operation();
    }
    const page = {
        renderView,
        on: vi.fn((event: string, listener: (event: unknown) => void) => {
            listeners.set(event, [...listeners.get(event) ?? [], listener]);
        }),
        emit: (...[event, payload]: readonly [string, unknown]) => {
            for (const listener of listeners.get(event) ?? []) listener(payload);
        },
        goto: vi.fn(async (destination: string, _settings: {waitUntil?: string}) => {
            await options.beforeNavigation?.(destination);
            url = destination;
            styled = false;
            error = '';
            const status = options.onNavigate?.(page, destination) ?? 200;
            return {ok: () => status >= 200 && status < 300, status: () => status};
        }),
        waitForFunction: vi.fn(async (predicate: () => unknown) => {
            if (runInPage(predicate)) return;
            await options.resources?.loaded;
            if (!runInPage(predicate)) throw new Error('Mocked browser was not ready.');
        }),
        addStyleTag: vi.fn(async () => { styled = true; }),
        evaluate: vi.fn(async (effect: (payload: RenderPayload) => void, payload: RenderPayload) => {
            runInPage(() => effect(payload));
        }),
        waitForTimeout: vi.fn(async (_milliseconds: number) => {}),
        locator: vi.fn((selector: string) => {
            expect(selector).toBe('[data-view-error="true"]');
            return {count: async () => error ? 1 : 0, first: () => ({textContent: async () => error})};
        }),
        viewportSize: vi.fn(() => viewport),
        setViewportSize: vi.fn(async (next: typeof viewport) => { viewport = {...next}; }),
        close: vi.fn(async () => {
            if (options.closeRejects) {
                closed = options.closeRejects.leavesClosed;
                throw new Error('page close failed');
            }
            closed = true;
        }),
        isClosed: vi.fn(() => closed)
    };
    return page;
}

function renderer(concurrency: number, options: BrowserFixtureOptions = {}) {
    const pages: MockPage[] = [];
    const contexts: Array<{close: ReturnType<typeof vi.fn<() => Promise<void>>>}> = [];
    let opening = 0;
    const browser = {
        newContext: vi.fn(async (_contextOptions: typeof RENDER_CONTEXT_OPTIONS) => {
            await options.beforeContext?.(opening++);
            const context = {
                newPage: vi.fn(async () => {
                    await options.beforePage?.(pages.length);
                    const page = mockPage(options);
                    pages.push(page);
                    return page;
                }),
                close: vi.fn(async () => {})
            };
            contexts.push(context);
            return context;
        }),
        close: vi.fn(async () => {})
    };
    const counters = createWorkCounters();
    // The test double exposes the Browser, BrowserContext and Page methods used by the pool.
    const pool = new DatasetRenderPool(browser as unknown as Browser, {baseUrl, concurrency, counters});
    return {browser, contexts, counters, pages, pool};
}

beforeEach(() => capture.mockReset());
afterEach(() => vi.unstubAllGlobals());

describe('DatasetRenderPool', () => {
    it('does no browser work for an empty selection', async () => {
        const {browser, pool} = renderer(8);
        await pool.preflight([]);
        expect(await pool.render([])).toEqual({renderedImages: 0, failures: []});
        await pool.close();

        expect(browser.newContext).not.toHaveBeenCalled();
        expect(browser.close).not.toHaveBeenCalled();
        expect(capture).not.toHaveBeenCalled();
    });

    it('renders both splits with one prepared page and counts its warm navigation only in preflight', async () => {
        const {browser, contexts, counters, pages, pool} = renderer(1);
        const first = task('a-view', 'train', 1);
        const second = task('a-view', 'validation', 2);

        await pool.preflight([view('a-view'), view('a-view')]);
        expect(capture).not.toHaveBeenCalled();
        expect(await pool.render([first, second])).toEqual({renderedImages: 2, failures: []});

        const [page] = pages;
        expect(browser.newContext).toHaveBeenCalledExactlyOnceWith(RENDER_CONTEXT_OPTIONS);
        expect(pages).toHaveLength(1);
        expect(page.goto).toHaveBeenCalledExactlyOnceWith(
            `${baseUrl}/visuals/views/fixture/a-view/view.html`, expect.objectContaining({waitUntil: 'networkidle'})
        );
        expect(page.addStyleTag).toHaveBeenCalledExactlyOnceWith({content: expect.stringContaining('animation: none !important')});
        expect(page.renderView.mock.calls).toEqual([[first.payload], [second.payload]]);
        expect(page.waitForTimeout.mock.calls).toEqual([[60], [60]]);
        expect(capture.mock.calls).toEqual([[page, first.outputPath], [page, second.outputPath]]);
        expect(counters.snapshot()).toMatchObject({
            'render.preflight.contexts_created': 1,
            'render.preflight.pages_created': 1,
            'render.preflight.navigations': 1,
            'render.samples_attempted': 2,
            'render.samples_rendered': 2
        });
        expect(counters.get('render.navigations')).toBe(0);
        expect(counters.get('render.pages_created')).toBe(0);
        expect(counters.get('render.samples_failed')).toBe(0);
        expect(counters.get('render.preflight.navigation_ms')).toBeGreaterThan(0);
        expect(counters.get('render.sample_ms')).toBeGreaterThan(0);

        expect(contexts[0].close).not.toHaveBeenCalled();
        await pool.close();
        expect(contexts[0].close).toHaveBeenCalledOnce();
        expect(browser.close).not.toHaveBeenCalled();
    });

    it('preflights distinct views with four slots and expands only to the render concurrency', async () => {
        const {browser, contexts, counters, pages, pool} = renderer(6);
        const ids = ['a-view', 'b-view', 'c-view', 'd-view', 'e-view', 'f-view'];
        try {
            await pool.preflight([...ids.map(view), view(ids[0])]);
            expect(contexts).toHaveLength(4);
            expect(pages).toHaveLength(4);
            expect(pages.flatMap(page => page.goto.mock.calls.map(([url]) => url)).sort()).toEqual(
                ids.map(id => `${baseUrl}/visuals/views/fixture/${id}/view.html`)
            );
            expect(counters.get('render.preflight.navigations')).toBe(6);
            expect(await pool.render(ids.map((id, index) => task(id, 'train', index)))).toEqual({renderedImages: 6, failures: []});
            expect(browser.newContext).toHaveBeenCalledTimes(6);
            expect(pages).toHaveLength(6);
            expect(counters.get('render.contexts_created')).toBe(2);
            expect(counters.get('render.pages_created')).toBe(2);
            expect(counters.get('render.navigations')).toBeGreaterThanOrEqual(2);
        } finally {
            await pool.close();
        }
        for (const context of contexts) expect(context.close).toHaveBeenCalledOnce();
    });

    it('uses the available concurrency for a scope containing only one view', async () => {
        const {pages, pool} = renderer(2);
        const releaseCapture = Promise.withResolvers<void>();
        capture.mockReturnValue(releaseCapture.promise);
        await pool.preflight([view('a-view')]);
        const rendering = pool.render([task('a-view', 'train', 1), task('a-view', 'validation', 2)]);
        try {
            await vi.waitFor(() => expect(capture).toHaveBeenCalledTimes(2));
            expect(new Set(capture.mock.calls.map(([page]) => page)).size).toBe(2);
            expect(pages).toHaveLength(2);
        } finally {
            releaseCapture.resolve();
            await rendering;
            await pool.close();
        }
        expect(await rendering).toEqual({renderedImages: 2, failures: []});
    });

    it('restores the canonical viewport before navigating after a tall capture', async () => {
        const {pages, pool} = renderer(1);
        const tall = task('b-view', 'train', 1);
        const short = task('a-view', 'validation', 2);
        const grownViewport = {...RENDER_CONTEXT_OPTIONS.viewport, height: 1600};
        capture.mockImplementation(async (page, path) => {
            if (path === tall.outputPath) await page.setViewportSize(grownViewport);
        });
        try {
            await pool.preflight([view('a-view'), view('b-view')]);
            expect(await pool.render([short, tall])).toEqual({renderedImages: 2, failures: []});
            const [page] = pages;
            expect(capture.mock.calls).toEqual([[page, tall.outputPath], [page, short.outputPath]]);
            expect(page.setViewportSize.mock.calls).toEqual([[grownViewport], [RENDER_CONTEXT_OPTIONS.viewport]]);
            expect(page.setViewportSize.mock.invocationCallOrder[1]).toBeLessThan(page.goto.mock.invocationCallOrder[2]);
        } finally {
            await pool.close();
        }
    });

    it('waits for loaded resources before it captures the render', async () => {
        const resourcesLoaded = Promise.withResolvers<void>();
        const resources = {ready: false, loaded: resourcesLoaded.promise};
        const {pages, pool} = renderer(1, {resources});
        await pool.preflight([view('a-view')]);
        const sample = task('a-view', 'train', 1);
        const rendering = pool.render([sample]);
        try {
            await vi.waitFor(() => expect(pages[0].renderView).toHaveBeenCalledExactlyOnceWith(sample.payload));
            expect(pages[0].waitForTimeout).not.toHaveBeenCalled();
            expect(capture).not.toHaveBeenCalled();
        } finally {
            resources.ready = true;
            resourcesLoaded.resolve();
            await rendering;
            await pool.close();
        }
        expect(await rendering).toEqual({renderedImages: 1, failures: []});
        expect(capture).toHaveBeenCalledExactlyOnceWith(pages[0], sample.outputPath);
    });

    it('replaces an errored page and keeps its failure while rendering the next same-view sample', async () => {
        const {browser, counters, pages, pool} = renderer(1, {invalidSeed: 1});
        const invalid = task('a-view', 'train', 1);
        const valid = task('a-view', 'validation', 2);
        try {
            await pool.preflight([view('a-view')]);
            const result = await pool.render([invalid, valid]);

            expect(result.renderedImages).toBe(1);
            expect(result.failures.map(error => error.message)).toEqual([
                expect.stringContaining(`${invalid.sampleKey}: Invalid problem data: fixture failed`)
            ]);
            expect(browser.newContext).toHaveBeenCalledOnce();
            expect(pages).toHaveLength(2);
            expect(pages[0].close).toHaveBeenCalledOnce();
            expect(capture).toHaveBeenCalledExactlyOnceWith(pages[1], valid.outputPath);
            expect(counters.snapshot()).toMatchObject({
                'render.pages_created': 1,
                'render.navigations': 1,
                'render.samples_attempted': 2,
                'render.samples_rendered': 1,
                'render.samples_failed': 1
            });
        } finally {
            await pool.close();
        }
    });

    it('waits for in-flight preflight work when another worker cannot create its context', async () => {
        const slowNavigation = Promise.withResolvers<void>();
        const releaseNavigation = Promise.withResolvers<void>();
        const {contexts, pool} = renderer(2, {
            async beforeContext(index) {
                if (index !== 0) return;
                await slowNavigation.promise;
                throw new Error('context could not be opened');
            },
            async beforeNavigation() {
                slowNavigation.resolve();
                await releaseNavigation.promise;
            }
        });
        const settled = vi.fn();
        const flight = pool.preflight([view('a-view'), view('b-view')]).then(
            () => { settled(); return null; }, error => { settled(); return error; }
        );
        try {
            await slowNavigation.promise;
            await new Promise<void>(resolve => setImmediate(resolve));
            expect(settled).not.toHaveBeenCalled();
        } finally {
            releaseNavigation.resolve();
            await flight;
            await pool.close();
        }
        expect(await flight).toBeInstanceOf(AggregateError);
        expect(contexts).toHaveLength(1);
        expect(contexts[0].close).toHaveBeenCalledOnce();
    });
    it('attributes browser diagnostics only to the sample that is rendering on a reused page', async () => {
        const [first, second, third] = [1, 2, 3].map(seed => task('a-view', 'train', seed));
        const {pages, pool} = renderer(1, {
            onRender(page, payload) {
                if (payload.seed === 1) page.emit(...browserEvent.consoleError('first sample console'));
                if (payload.seed === 3) page.emit(...browserEvent.pageError('third sample failed'));
            }
        });
        // An error that arrives after the first capture must not fail the next sample.
        capture.mockImplementation(async (page, path) => {
            if (path === first.outputPath) (page as unknown as MockPage).emit(...browserEvent.pageError('late first error'));
        });
        try {
            await pool.preflight([view('a-view')]);
            const result = await pool.render([first, second, third]);

            expect(result.renderedImages).toBe(2);
            expect(result.failures).toHaveLength(1);
            const [failure] = result.failures.map(error => error.message);
            expect(failure).toMatch(new RegExp(`^Failed to render ${third.sampleKey}: page error: third sample failed`));
            expect(failure).not.toContain('late first error');
            expect(failure).not.toContain('first sample console');
            expect(capture.mock.calls.map(([page, path]) => [pages.indexOf(page as unknown as MockPage), path]))
                .toEqual([[0, first.outputPath], [0, second.outputPath]]);
        } finally {
            await pool.close();
        }
    });

    it('rejects a preflight view on HTTP failure without carrying an earlier view\'s console errors', async () => {
        const {pages, pool} = renderer(1, {
            onNavigate(page, url) {
                if (url.includes('/a-view/')) {
                    page.emit(...browserEvent.consoleError('a-view console'));
                    page.emit(...browserEvent.consoleLog('a-view log'));
                    page.emit(...browserEvent.requestFailed(`${baseUrl}/node_modules/.vite/deps/react.js`, 'net::ERR_ABORTED'));
                    page.emit(...browserEvent.requestFailed('https://elsewhere.test/font.woff2', 'net::ERR_FAILED'));
                }
                if (url.includes('/b-view/')) return 404;
            }
        });
        try {
            const error = await pool.preflight(['a-view', 'b-view', 'c-view'].map(view)).catch(failure => failure);
            expect(error).toBeInstanceOf(AggregateError);
            const url = `${baseUrl}/visuals/views/fixture/b-view/view.html`;
            expect((error as AggregateError).errors.map(failure => failure.message)).toEqual([
                `Renderer preflight failed for b-view (${url}): View returned HTTP 404: ${url}`
            ]);
            // The first failure stops the queue before c-view.
            expect(pages[0].goto.mock.calls.map(([destination]) => destination.split('/').at(-2))).toEqual(['a-view', 'b-view']);
        } finally {
            await pool.close();
        }
    });

    it.each([
        ['an uncaught page error', browserEvent.pageError('module failed'),
            'page error: module failed; console error: console detail'],
        ['a failed local request', browserEvent.requestFailed(`${baseUrl}/src/missing.ts`, 'net::ERR_FAILED'),
            `console error: console detail; request failed: ${baseUrl}/src/missing.ts (net::ERR_FAILED)`]
    ] as const)('rejects a preflight view after %s', async (_case, event, detail) => {
        const {pool} = renderer(1, {
            onNavigate(page) {
                page.emit(event[0], event[1]);
                page.emit(...browserEvent.consoleError('console detail'));
            }
        });
        try {
            const error = await pool.preflight([view('a-view')]).catch(failure => failure);
            expect((error as AggregateError).errors.map(failure => failure.message)).toEqual([
                `Renderer preflight failed for a-view (${baseUrl}/visuals/views/fixture/a-view/view.html): ${detail}`
            ]);
        } finally {
            await pool.close();
        }
    });

    it('fails one sample on an HTTP error during render and navigates again for the next', async () => {
        let navigations = 0;
        const {counters, pages, pool} = renderer(1, {onNavigate: () => ++navigations === 1 ? 500 : undefined});
        const [failed, rendered] = [1, 2].map(seed => task('a-view', 'train', seed));
        try {
            const result = await pool.render([failed, rendered]);
            const url = `${baseUrl}/visuals/views/fixture/a-view/view.html`;
            expect(result).toEqual({renderedImages: 1, failures: [
                new Error(`Failed to render ${failed.sampleKey}: View returned HTTP 500: ${url}`)
            ]});
            expect(pages).toHaveLength(2);
            expect(pages[0].close).toHaveBeenCalledOnce();
            expect(capture).toHaveBeenCalledExactlyOnceWith(pages[1], rendered.outputPath);
            expect(counters.snapshot()).toMatchObject({'render.navigations': 2, 'render.pages_created': 2,
                'render.samples_failed': 1, 'render.samples_rendered': 1});
        } finally {
            await pool.close();
        }
    });

    it('continues after a page close that rejects once the page is closed', async () => {
        const {pages, pool} = renderer(1, {invalidSeed: 1, closeRejects: {leavesClosed: true}});
        try {
            const result = await pool.render([task('a-view', 'train', 1), task('a-view', 'train', 2)]);
            expect(result.renderedImages).toBe(1);
            expect(result.failures.map(error => error.message)).toEqual([
                expect.stringContaining('Invalid problem data: fixture failed')
            ]);
            expect(pages).toHaveLength(2);
        } finally {
            await pool.close();
        }
    });

    it('reports unattempted samples when a worker dies on a page that would not close', async () => {
        const {pool} = renderer(1, {invalidSeed: 1, closeRejects: {leavesClosed: false}});
        try {
            const result = await pool.render([task('a-view', 'train', 1), task('a-view', 'train', 2)]);
            expect(result.renderedImages).toBe(0);
            expect(result.failures.map(error => error.message)).toEqual([
                expect.stringContaining('Invalid problem data: fixture failed'),
                'Render worker failed: page close failed',
                'Attempted 1/2 expected renders.'
            ]);
        } finally {
            await pool.close();
        }
    });

    it('lets another worker finish the queue a dying worker had claimed', async () => {
        const tasks = [...[1, 3, 5].map(seed => task('a-view', 'train', seed)), task('b-view', 'train', 2)];
        // Pages 0 and 1 open the two workers; page 2 would replace the page after the invalid sample.
        const {pool} = renderer(2, {
            invalidSeed: 1,
            async beforePage(index) {
                if (index === 2) throw new Error('page could not be opened');
            }
        });
        try {
            const result = await pool.render(tasks);
            expect(result.renderedImages).toBe(3);
            expect(result.failures.map(error => error.message)).toEqual([
                expect.stringContaining(`${tasks[0].sampleKey}: Invalid problem data`),
                'Render worker failed: page could not be opened'
            ]);
            expect(capture.mock.calls.map(([, path]) => path).sort()).toEqual(
                [tasks[1], tasks[2], tasks[3]].map(sample => sample.outputPath).sort()
            );
        } finally {
            await pool.close();
        }
    });

    it('fails every sample when no render worker can open a browser context', async () => {
        const {contexts, pool} = renderer(2, {
            async beforeContext() {
                throw new Error('browser disconnected');
            }
        });
        try {
            expect(await pool.render([task('a-view', 'train', 1), task('b-view', 'train', 2)])).toEqual({
                renderedImages: 0,
                failures: [
                    new Error('Render worker failed: browser disconnected'),
                    new Error('Render worker failed: browser disconnected'),
                    new Error('Attempted 0/2 expected renders.')
                ]
            });
            expect(contexts).toHaveLength(0);
            expect(capture).not.toHaveBeenCalled();
        } finally {
            await pool.close();
        }
    });
});
