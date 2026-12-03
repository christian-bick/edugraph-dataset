import type {WorkCounters} from './work-counters.ts';

type RenderPhase = 'preflight' | 'render';

function renderPrefix(phase: RenderPhase): string {
    return phase === 'preflight' ? 'render.preflight' : 'render';
}

export function initializeRenderWork(counters: WorkCounters): void {
    for (const phase of ['preflight', 'render'] as const) {
        const prefix = renderPrefix(phase);
        for (const name of ['contexts_created', 'pages_created', 'navigations', 'navigation_ms']) {
            counters.add(`${prefix}.${name}`, 0);
        }
    }
    for (const name of ['samples_attempted', 'samples_rendered', 'samples_failed', 'sample_ms']) {
        counters.add(`render.${name}`, 0);
    }
}

export function recordRenderResource(counters: WorkCounters, phase: RenderPhase, resource: 'contexts' | 'pages'): void {
    counters.add(`${renderPrefix(phase)}.${resource}_created`);
}

async function measureRenderWork(counters: WorkCounters, name: string, operation: () => Promise<void>): Promise<void> {
    const started = performance.now();
    try {
        await operation();
    } finally {
        counters.add(name, performance.now() - started);
    }
}

export function measureRenderNavigation(counters: WorkCounters, phase: RenderPhase, navigate: () => Promise<void>): Promise<void> {
    const prefix = renderPrefix(phase);
    counters.add(`${prefix}.navigations`);
    return measureRenderWork(counters, `${prefix}.navigation_ms`, navigate);
}

export function measureRenderSample(counters: WorkCounters, render: () => Promise<void>): Promise<void> {
    return measureRenderWork(counters, 'render.sample_ms', render);
}
