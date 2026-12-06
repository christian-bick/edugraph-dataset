import type {ReactNode} from 'react';

type Positions = Readonly<{x: (coordinate: number) => number; y: (coordinate: number) => number}>;

/** Project coordinate values supplied by the payload onto a square, equally scaled grid. */
export function GradeEightCoordinateGrid({extent, children, xLabel = 'x', yLabel = 'y'}: {
    extent: number;
    children?: (position: Positions) => ReactNode;
    xLabel?: string;
    yLabel?: string;
}) {
    const ticks = Array.from({length: 2 * extent + 1}, (_, index) => index - extent);
    const x = (coordinate: number) => 244 + coordinate * 192 / extent;
    const y = (coordinate: number) => 236 - coordinate * 192 / extent;
    const labelEvery = extent > 8 ? 2 : 1;
    return <svg viewBox="0 0 488 481" className="mx-auto block w-full max-w-[500px] rounded-lg border border-slate-200 bg-white"
        role="img" aria-label="Cartesian coordinate plane with equally scaled axes">
        {ticks.filter(tick => tick !== 0).map(tick => <g key={tick}>
            <line x1={x(tick)} x2={x(tick)} y1={y(extent)} y2={y(-extent)} stroke="#e2e8f0" />
            <line x1={x(-extent)} x2={x(extent)} y1={y(tick)} y2={y(tick)} stroke="#e2e8f0" />
            {tick % labelEvery === 0 && <>
                <text x={x(tick)} y={y(-extent) + 18} textAnchor="middle" fill="#334155" fontSize="12">{tick}</text>
                <text x={x(-extent) - 8} y={y(tick) + 4} textAnchor="end" fill="#334155" fontSize="12">{tick}</text>
            </>}
        </g>)}
        <line x1={x(-extent)} x2={x(extent) + 7} y1={y(0)} y2={y(0)} stroke="#334155" strokeWidth="1.5" />
        <line x1={x(0)} x2={x(0)} y1={y(-extent)} y2={y(extent) - 7} stroke="#334155" strokeWidth="1.5" />
        <text x={x(0)} y={y(-extent) + 18} textAnchor="middle" fill="#334155" fontSize="12">0</text>
        <text x={x(-extent) - 8} y={y(0) + 4} textAnchor="end" fill="#334155" fontSize="12">0</text>
        <text x={x(0) + 7} y={y(extent) - 16} fill="#0f172a" fontSize="14" fontWeight="600">{yLabel}</text>
        <text x={x(0)} y={y(-extent) + 41} textAnchor="middle" fill="#0f172a" fontSize="14" fontWeight="600">{xLabel}</text>
        {children?.({x, y})}
    </svg>;
}
