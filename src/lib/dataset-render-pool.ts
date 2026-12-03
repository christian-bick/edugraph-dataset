import type {Browser, BrowserContext, Page} from 'playwright';
import type {RenderPayload} from '../types/ml-engine.ts';
import {captureViewScreenshot} from './capture-view.ts';
import {radixSortUtf8} from './content-identity.ts';
import {RENDER_CONTEXT_OPTIONS} from './render-environment.ts';
import {measureRenderNavigation, measureRenderSample, recordRenderResource} from './render-work.ts';
import type {WorkCounters} from './work-counters.ts';

const MAX_PREFLIGHT_CONCURRENCY = 4;
const DISABLE_ANIMATIONS = '*, *::before, *::after { transition: none !important; animation: none !important; }';

export interface DatasetRenderView {
    viewId: string;
    relativePath: string;
}

export interface DatasetRenderTask extends DatasetRenderView {
    sampleKey: string;
    payload: RenderPayload;
    outputPath: string;
}

interface PageDiagnostics {
    pageErrors: string[];
    consoleErrors: string[];
    failedRequests: string[];
}

interface RenderWorker {
    context: BrowserContext;
    page: Page;
    diagnostics: PageDiagnostics;
    url?: string;
    animationsDisabled: boolean;
}

interface ViewQueue {
    url: string;
    tasks: DatasetRenderTask[];
    next: number;
}

function attachPageDiagnostics(page: Page, baseUrl: string): PageDiagnostics {
    const diagnostics: PageDiagnostics = {pageErrors: [], consoleErrors: [], failedRequests: []};
    page.on('pageerror', error => diagnostics.pageErrors.push(error.message || String(error)));
    page.on('console', message => {
        if (message.type() === 'error') diagnostics.consoleErrors.push(message.text());
    });
    page.on('requestfailed', request => {
        const errorText = request.failure()?.errorText ?? 'failed';
        // Vite can abort superseded optimized-dependency requests during navigation.
        if (request.url().startsWith(baseUrl) && errorText !== 'net::ERR_ABORTED') {
            diagnostics.failedRequests.push(`${request.url()} (${errorText})`);
        }
    });
    return diagnostics;
}

function resetDiagnostics(diagnostics: PageDiagnostics): void {
    diagnostics.pageErrors.length = 0;
    diagnostics.consoleErrors.length = 0;
    diagnostics.failedRequests.length = 0;
}

function formatDiagnostics(diagnostics: PageDiagnostics): string {
    return [
        ...diagnostics.pageErrors.map(error => `page error: ${error}`),
        ...diagnostics.consoleErrors.map(error => `console error: ${error}`),
        ...diagnostics.failedRequests.map(error => `request failed: ${error}`)
    ].join('; ');
}

const errorMessage = (error: unknown): string => error instanceof Error ? error.message : String(error);

/** Bounded contexts and pages shared by preflight and every render batch in one generation. */
export class DatasetRenderPool {
    private readonly contexts: BrowserContext[] = [];
    private readonly workers: RenderWorker[] = [];
    private readonly baseUrl: string;
    private readonly concurrency: number;
    private readonly counters: WorkCounters;

    constructor(private readonly browser: Browser, options: {
        baseUrl: string;
        concurrency: number;
        counters: WorkCounters;
    }) {
        this.baseUrl = options.baseUrl.replace(/\/$/, '');
        this.concurrency = options.concurrency;
        this.counters = options.counters;
    }

    private viewUrl(relativePath: string): string {
        return `${this.baseUrl}/visuals/views/${relativePath}/view.html`;
    }

    private async openPage(context: BrowserContext, phase: 'preflight' | 'render'): Promise<RenderWorker> {
        const page = await context.newPage();
        recordRenderResource(this.counters, phase, 'pages');
        return {context, page, diagnostics: attachPageDiagnostics(page, this.baseUrl), animationsDisabled: false};
    }

    private async openWorker(phase: 'preflight' | 'render'): Promise<RenderWorker> {
        const context = await this.browser.newContext(RENDER_CONTEXT_OPTIONS);
        this.contexts.push(context);
        recordRenderResource(this.counters, phase, 'contexts');
        const worker = await this.openPage(context, phase);
        this.workers.push(worker);
        return worker;
    }

    private async navigate(worker: RenderWorker, url: string, phase: 'preflight' | 'render'): Promise<void> {
        const {page} = worker;
        const nominal = RENDER_CONTEXT_OPTIONS.viewport;
        const current = page.viewportSize();
        // A tall screenshot may have enlarged this page. Start the next document at the canonical size.
        if (current?.width !== nominal.width || current?.height !== nominal.height) {
            await page.setViewportSize({...nominal});
        }
        worker.url = undefined;
        worker.animationsDisabled = false;
        await measureRenderNavigation(this.counters, phase, async () => {
            const response = await page.goto(url, {waitUntil: 'networkidle'});
            if (!response || !response.ok()) {
                throw new Error(`View returned HTTP ${response?.status() ?? 'no response'}: ${url}`);
            }
            await page.waitForFunction(() => typeof window.renderView === 'function');
            if (phase === 'render') await this.disableAnimations(worker);
        });
        worker.url = url;
    }

    async preflight(views: readonly DatasetRenderView[]): Promise<void> {
        const byId = new Map(views.map(view => [view.viewId, view]));
        const queue = radixSortUtf8([...byId.keys()]).map(id => byId.get(id)!);
        const failures: Error[] = [];
        let next = 0;
        const run = async () => {
            try {
                const worker = await this.openWorker('preflight');
                while (failures.length === 0 && next < queue.length) {
                    const view = queue[next++];
                    const url = this.viewUrl(view.relativePath);
                    resetDiagnostics(worker.diagnostics);
                    try {
                        await this.navigate(worker, url, 'preflight');
                        if (worker.diagnostics.pageErrors.length || worker.diagnostics.failedRequests.length) {
                            throw new Error(formatDiagnostics(worker.diagnostics));
                        }
                    } catch (error) {
                        const message = errorMessage(error);
                        const detail = formatDiagnostics(worker.diagnostics);
                        failures.push(new Error(`Renderer preflight failed for ${view.viewId} (${url}): ${message}`
                            + (detail && detail !== message ? `; ${detail}` : '')));
                    }
                }
            } catch (error) {
                failures.push(new Error(`Renderer preflight worker failed: ${errorMessage(error)}`));
            }
        };

        await Promise.all(Array.from({length: Math.min(this.concurrency, MAX_PREFLIGHT_CONCURRENCY, queue.length)}, run));
        if (failures.length > 0) throw new AggregateError(failures, 'Renderer preflight failed.');
    }

    async render(tasks: readonly DatasetRenderTask[], onProgress?: (completed: number) => void):
        Promise<{renderedImages: number; failures: Error[]}> {
        const byUrl = new Map<string, ViewQueue>();
        for (const task of tasks) {
            const url = this.viewUrl(task.relativePath);
            const queue = byUrl.get(url) ?? {url, tasks: [], next: 0};
            queue.tasks.push(task);
            byUrl.set(url, queue);
        }
        const groups = radixSortUtf8([...byUrl.keys()]).map(url => byUrl.get(url)!);
        const unclaimed = new Set(groups);
        const hasWork = (queue: ViewQueue) => queue.next < queue.tasks.length;
        const workers = Array.from({length: Math.min(this.concurrency, tasks.length)}, (_, index) => {
            const worker = this.workers[index];
            const queue = worker?.url ? byUrl.get(worker.url) : undefined;
            return {worker, queue: queue && unclaimed.delete(queue) ? queue : undefined};
        });

        const failures: Error[] = [];
        let attempts = 0;
        let completed = 0;
        let renderedImages = 0;
        const run = async ({worker: warmWorker, queue: warmQueue}: typeof workers[number]) => {
            const worker = warmWorker ?? await this.openWorker('render');
            let queue = warmQueue;
            while (true) {
                if (!queue || !hasWork(queue)) {
                    // Keep a view on one worker while other views are available. Share work
                    // with idle workers at the tail and in single-view runs.
                    queue = unclaimed.values().next().value ?? groups.find(hasWork);
                    if (!queue) break;
                    unclaimed.delete(queue);
                }
                const task = queue.tasks[queue.next++];
                attempts++;
                this.counters.add('render.samples_attempted');
                resetDiagnostics(worker.diagnostics);
                try {
                    if (worker.url !== queue.url) await this.navigate(worker, queue.url, 'render');
                    await measureRenderSample(this.counters, () => this.capture(worker, task));
                    renderedImages++;
                    this.counters.add('render.samples_rendered');
                } catch (error) {
                    this.counters.add('render.samples_failed');
                    const message = errorMessage(error);
                    const detail = message.startsWith('Invalid problem data:') ? '' : formatDiagnostics(worker.diagnostics);
                    failures.push(new Error(`Failed to render ${task.sampleKey}: ${message}` + (detail ? `; ${detail}` : '')));
                    // A React error boundary can remain tripped until the document is replaced.
                    await worker.page.close().catch(error => {
                        if (!worker.page.isClosed()) throw error;
                    });
                    Object.assign(worker, await this.openPage(worker.context, 'render'), {url: undefined});
                } finally {
                    onProgress?.(++completed);
                }
            }
        };

        for (const result of await Promise.allSettled(workers.map(run))) {
            if (result.status === 'rejected') failures.push(new Error(`Render worker failed: ${errorMessage(result.reason)}`));
        }
        if (attempts !== tasks.length) failures.push(new Error(`Attempted ${attempts}/${tasks.length} expected renders.`));
        return {renderedImages, failures};
    }

    private async disableAnimations(worker: RenderWorker): Promise<void> {
        if (!worker.animationsDisabled) {
            await worker.page.addStyleTag({content: DISABLE_ANIMATIONS});
            worker.animationsDisabled = true;
        }
    }

    private async capture(worker: RenderWorker, task: DatasetRenderTask): Promise<void> {
        const {page} = worker;
        await this.disableAnimations(worker);
        await page.evaluate(payload => window.renderView!(payload), task.payload);
        await page.waitForFunction(() => document.fonts.status === 'loaded'
            && Array.from(document.images).every(image => image.complete && image.naturalWidth > 0));
        await page.waitForTimeout(60);
        if (worker.diagnostics.pageErrors.length > 0) throw new Error(formatDiagnostics(worker.diagnostics));
        const viewErrorLocator = page.locator('[data-view-error="true"]');
        const viewError = await viewErrorLocator.count() > 0 ? await viewErrorLocator.first().textContent() : null;
        if (viewError) throw new Error(viewError.trim());
        await captureViewScreenshot(page, task.outputPath);
    }

    async close(): Promise<void> {
        const contexts = this.contexts.splice(0);
        this.workers.length = 0;
        const results = await Promise.allSettled(contexts.map(async context => context.close()));
        const failures = results.flatMap(result => result.status === 'rejected' ? [result.reason] : []);
        if (failures.length > 0) throw new AggregateError(failures, 'Renderer context cleanup failed.');
    }
}
