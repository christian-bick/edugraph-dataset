export function CoverageRing({covered, total, compact = false}: {covered: number; total: number; compact?: boolean}) {
    const percent = total ? 100 * covered / total : 0;
    return (
        <span className={compact ? 'flex items-center gap-1.5' : 'relative grid size-24 shrink-0 place-items-center'}>
            <svg className={compact ? 'size-5 -rotate-90' : 'absolute inset-0 -rotate-90'}
                viewBox="0 0 100 100" fill="none" strokeWidth={compact ? 12 : 9} aria-hidden="true">
                <circle cx="50" cy="50" r="44" className="stroke-slate-200"/>
                <circle cx="50" cy="50" r="44" pathLength="100" strokeDasharray={`${percent} 100`} className="stroke-brand"/>
            </svg>
            <span className={compact ? 'text-sm font-semibold tabular-nums' : 'text-xl font-bold tracking-tight'}>
                {Math.round(percent)}%
            </span>
        </span>
    );
}
