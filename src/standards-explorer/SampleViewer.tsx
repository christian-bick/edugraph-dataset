import { useEffect, useRef, useState } from 'react';
import type { AssetIndex, ReleasedAssetSample } from '../lib/asset-index-reader.ts';
import { ConceptBadges, CoverageModuleBadges } from './Badges.tsx';
import { Icon } from './Icon.tsx';
import { sampleAssetUrl } from './model.ts';
import { useExplorerStore } from './store.ts';
import type { StandardCoverage, StandardNode } from './types.ts';

interface SampleProps {
    index: AssetIndex;
    standard: Pick<StandardNode, 'id' | 'description'>;
    coverage: StandardCoverage;
    labels: string[];
    samples: ReleasedAssetSample[];
}

export function SampleLauncher({ ariaLabel, ...props }: SampleProps & { ariaLabel: string }) {
    const [open, setOpen] = useState(false);
    const trigger = useRef<HTMLButtonElement>(null);
    if (!props.samples.length) return null;

    return (
        <>
            <button
                ref={trigger}
                type="button"
                aria-label={ariaLabel}
                title={ariaLabel}
                aria-haspopup="dialog"
                onClick={() => setOpen(true)}
                className="inline-flex min-h-9 shrink-0 items-center justify-center gap-1.5 self-start rounded-lg border border-line bg-surface px-2.5 text-xs font-semibold text-brand hover:border-teal-300 hover:bg-teal-50"
            >
                <Icon name="image" size={16} />
                {props.samples.length}
            </button>
            {open && (
                <SampleViewer {...props} onClose={() => {
                    setOpen(false);
                    trigger.current?.focus({ preventScroll: true });
                }} />
            )}
        </>
    );
}

function SampleImage({ src, alt }: { src: string; alt: string }) {
    const [state, setState] = useState<'loading' | 'loaded' | 'error'>('loading');

    if (state === 'error') {
        return (
            <div className="text-center text-sm text-muted">
                <p role="alert">This image could not be loaded.</p>
                <button
                    type="button"
                    className="mt-2 inline-flex items-center gap-2 rounded-lg border border-line bg-surface px-3 py-2 font-semibold text-brand hover:bg-teal-50"
                    onClick={event => {
                        // Keep keyboard navigation inside the dialog when Retry unmounts.
                        event.currentTarget.closest('dialog')?.focus();
                        setState('loading');
                    }}
                >
                    <Icon name="arrows-rotate" /> Retry
                </button>
            </div>
        );
    }

    return (
        <>
            {state === 'loading' && <span role="status" className="absolute text-sm text-muted">Loading image…</span>}
            <img
                src={src}
                alt={alt}
                onError={() => setState('error')}
                onLoad={() => setState('loaded')}
                className={`max-h-full max-w-full rounded-lg bg-white object-contain shadow-sm ${state === 'loading' ? 'invisible' : ''}`}
            />
        </>
    );
}

const navigationClass = 'grid size-10 place-items-center rounded-lg border border-line bg-surface text-ink hover:bg-canvas aria-disabled:cursor-default aria-disabled:opacity-30';

function SampleViewer({ index, standard, coverage, labels, samples, onClose }: SampleProps & { onClose: () => void }) {
    const dialog = useRef<HTMLDialogElement>(null);
    const assetSource = useExplorerStore(state => state.assetSource);
    const snapshot = useExplorerStore(state => state.localSnapshotId);
    const [position, setPosition] = useState(0);
    const sample = samples[position];
    const src = sampleAssetUrl(index, sample, assetSource, snapshot);
    const move = (delta: number) => setPosition(current => Math.max(0, Math.min(current + delta, samples.length - 1)));

    useEffect(() => {
        dialog.current?.showModal();
    }, []);

    return (
        <dialog
            ref={dialog}
            aria-label="Sample preview"
            onClose={onClose}
            onClick={event => {
                if (event.target === event.currentTarget) event.currentTarget.close();
            }}
            onKeyDown={event => {
                if (event.key === 'Escape') event.stopPropagation();
                if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
                    event.preventDefault();
                    move(event.key === 'ArrowLeft' ? -1 : 1);
                }
            }}
            className="m-auto h-[92dvh] max-h-[92dvh] w-[96vw] max-w-5xl overflow-hidden rounded-2xl bg-surface p-0 text-ink shadow-2xl backdrop:bg-slate-950/60 sm:h-[86dvh] sm:w-[90vw]"
        >
            <div className="flex h-full flex-col text-left">
                <header className="flex items-start gap-4 border-b border-line px-4 py-3 sm:px-6 sm:py-4">
                    <div className="min-w-0 flex-1">
                        <h2 className="font-mono text-sm font-bold text-brand">{standard.id}</h2>
                        <p className="mt-1 max-h-[12dvh] overflow-y-auto text-sm leading-relaxed">{standard.description}</p>
                    </div>
                    <button
                        type="button"
                        aria-label="Close image preview"
                        onClick={() => dialog.current?.close()}
                        className="grid size-10 shrink-0 place-items-center rounded-lg text-muted hover:bg-canvas hover:text-ink"
                    >
                        <Icon name="xmark" size={20} />
                    </button>
                </header>
                <div className="relative flex min-h-0 flex-1 items-center justify-center bg-canvas p-3 sm:p-6">
                    <SampleImage key={src} src={src} alt={`${sample.mode} sample rendered with ${sample.view}`} />
                </div>
                <div className="flex items-center justify-between gap-2 border-y border-line px-3 py-2 sm:px-6">
                    <div className="text-xs font-medium text-muted sm:text-sm" aria-live="polite">
                        <span className="font-semibold text-ink capitalize">{sample.mode}</span>
                        <span className="mx-2 text-slate-400">·</span>
                        {sample.split === 'train' ? 'Training' : 'Validation'}
                    </div>
                    <div className="flex shrink-0 items-center gap-2 sm:gap-4">
                        <button type="button" className={navigationClass} aria-label="Previous image" aria-disabled={position === 0} onClick={() => move(-1)}>
                            <Icon name="chevron-left" />
                        </button>
                        <span className="text-xs font-semibold text-muted tabular-nums" aria-live="polite">{position + 1} of {samples.length}</span>
                        <button type="button" className={navigationClass} aria-label="Next image" aria-disabled={position === samples.length - 1} onClick={() => move(1)}>
                            <Icon name="chevron-right" />
                        </button>
                    </div>
                </div>
                <footer className="max-h-[22dvh] space-y-3 overflow-y-auto px-4 py-3 sm:px-6 sm:py-4">
                    <div className="flex flex-wrap gap-1.5">
                        <ConceptBadges coverage={coverage} labels={labels} emptyText="No labels" />
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                        <CoverageModuleBadges modules={[
                            { kind: 'generator', name: sample.generator },
                            { kind: 'view', name: sample.view },
                        ]} />
                    </div>
                </footer>
            </div>
        </dialog>
    );
}
