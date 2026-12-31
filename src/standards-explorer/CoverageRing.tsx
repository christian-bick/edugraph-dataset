import type {TargetCounts} from './model.ts';

export function CoverageRing({targets, compact = false}: {targets: TargetCounts; compact?: boolean}) {
    const {matched, matchedInFullyCovered: full, total} = targets;
    const partial = matched - full;
    const percent = total ? Math.round(100 * matched / total) : 0;
    const label = `${percent}% of targets matched${compact ? ' overall' : ''} (${matched} of ${total}). `
        + `${full} in fully covered entries, ${partial} in partially covered entries.`;
    return (
        <span role="img" aria-label={label} title={label}
            className={compact ? 'flex items-center gap-1.5' : 'relative grid size-24 shrink-0 place-items-center'}>
            <svg className={compact ? 'size-6 -rotate-90' : 'absolute inset-0 -rotate-90'}
                viewBox="0 0 100 100" fill="none" strokeWidth={compact ? 13 : 10} aria-hidden="true">
                <circle cx="50" cy="50" r="43" className="stroke-slate-200"/>
                {/* Measure both arcs in targets so their shared boundary needs no rounding. */}
                {full > 0 && <circle cx="50" cy="50" r="43" pathLength={total} className="stroke-brand"
                    strokeDasharray={`${full} ${total}`}/>}
                {partial > 0 && <circle cx="50" cy="50" r="43" pathLength={total} className="stroke-coverage-partial"
                    strokeDasharray={`${partial} ${total}`} strokeDashoffset={-full}/>}
            </svg>
            <span className={compact ? 'text-sm font-semibold tabular-nums' : 'text-xl font-bold tracking-tight'}>
                {percent}%
            </span>
        </span>
    );
}
