export function IntegralRegionPlot({left, right, f, g, cuts, minY, maxY, showCuts}: {
    left: number; right: number; f: (x: number) => number; g: (x: number) => number; cuts: readonly number[];
    minY: number; maxY: number; showCuts: boolean;
}) {
    const minX = Math.min(0, left) - 0.4, maxX = Math.max(0, right) + 0.4;
    const x = (value: number) => 46 + 548 * (value - minX) / (maxX - minX);
    const y = (value: number) => 224 - 198 * (value - minY) / (maxY - minY);
    const points = (fn: (value: number) => number, start: number, end: number) => Array.from({length: 61}, (_, index) => {
        const value = start + (end - start) * index / 60;
        return `${x(value)},${y(fn(value))}`;
    });
    const ticks = Array.from({length: Math.floor(maxX) - Math.ceil(minX) + 1}, (_, index) => Math.ceil(minX) + index);
    const yStep = Math.max(1, Math.ceil((maxY - minY) / 7));
    const yTicks = Array.from({length: Math.floor(maxY / yStep) - Math.ceil(minY / yStep) + 1}, (_, index) => yStep * (Math.ceil(minY / yStep) + index));
    return <svg viewBox="0 0 640 258" width="640" height="258" className="max-w-full" role="img" aria-label="Cartesian plot of two boundary curves with the region between them shaded">
        {ticks.map(tick => <g key={tick}><line x1={x(tick)} x2={x(tick)} y1="24" y2="224" stroke="#e2e8f0" />
            <text x={x(tick)} y="244" textAnchor="middle" fill="#475569" fontSize="12">{tick}</text></g>)}
        {yTicks.map(tick => <g key={tick}><line x1="46" x2="594" y1={y(tick)} y2={y(tick)} stroke="#e2e8f0" />
            <text x="38" y={y(tick) + 4} textAnchor="end" fill="#475569" fontSize="12">{tick}</text></g>)}
        <line x1="46" x2="605" y1={y(0)} y2={y(0)} stroke="#334155" /><text x="610" y={y(0) + 4} fontSize="14">x</text>
        <line x1={x(0)} x2={x(0)} y1="22" y2="224" stroke="#334155" /><text x={x(0) + 6} y="16" fontSize="14">y</text>
        {cuts.slice(1).map((end, index) => <polygon key={end} points={[...points(f, cuts[index]!, end), ...points(g, end, cuts[index]!)].join(' ')} fill={index % 2 ? '#f5d0fe' : '#bfdbfe'} />)}
        <polyline points={points(f, left, right).join(' ')} fill="none" stroke="#1d4ed8" strokeWidth="3" />
        <polyline points={points(g, left, right).join(' ')} fill="none" stroke="#a21caf" strokeDasharray="7 3" strokeWidth="2.5" />
        {showCuts && cuts.map(cut => <line key={cut} x1={x(cut)} x2={x(cut)} y1={y(Math.min(f(cut), g(cut), 0))} y2={y(Math.max(f(cut), g(cut), 0))} stroke="#065f46" strokeDasharray="3 3" />)}
    </svg>;
}
