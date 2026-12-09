import type {MatrixIndexedProblem} from '../../../types/matrix-problems.ts';

const axes = {inventory: 'Rows identify branches, columns identify products, and entries count units in stock.',
    payoff: 'Rows identify your choices, columns identify the opponent’s choices, and entries give your signed payoff in points.',
    network: 'Rows are starting vertices and columns are destinations. Each arrow counts once. There are no loops.'};
export const matrixAxes = (data: MatrixIndexedProblem) => axes[data.context];
export function reading(context: MatrixIndexedProblem['context'], row: string, column: string, value: number): string {
    if (context === 'inventory') return `${row} stocks ${value} units of ${column}.`;
    if (context === 'payoff') return `Choosing ${row} against ${column} gives a payoff of ${value} points.`;
    return value ? `There is an arrow from ${row} to ${column}.` : `There is no arrow from ${row} to ${column}.`;
}
export function DirectedNetwork({data}: {data: MatrixIndexedProblem}) {
    const keys = data.source.rows;
    const points = keys.map((_, i) => {const a = 2 * Math.PI * i / keys.length - Math.PI / 2;
        return {x: 142 + 102 * Math.cos(a), y: 87 + 66 * Math.sin(a)};});
    return <svg viewBox="0 0 284 176" className="mx-auto block w-[310px] max-w-full" role="img" aria-label="Directed graph to encode">
        <defs><marker id="network-arrow" viewBox="0 0 10 8" refX="9" refY="4" markerWidth="7" markerHeight="6"
            orient="auto"><path d="M0 0 L10 4 L0 8 Z" fill="#334155"/></marker></defs>
        {data.edges.map(({from, to}) => {
            const p = points[from]!, q = points[to]!, length = Math.hypot(q.x - p.x, q.y - p.y);
            const dx = (q.x - p.x) / length, dy = (q.y - p.y) / length;
            return <line key={`${from}-${to}`} aria-label={`${keys[from]} to ${keys[to]}`}
                x1={p.x + 14 * dx} y1={p.y + 14 * dy} x2={q.x - 16 * dx} y2={q.y - 16 * dy}
                stroke="#334155" strokeWidth="2" markerEnd="url(#network-arrow)"/>;
        })}
        {points.map((p, i) => <g key={i}><circle cx={p.x} cy={p.y} r="14" fill="#dbeafe" stroke="#1e40af" strokeWidth="1.5"/>
            <text x={p.x} y={p.y + 5} textAnchor="middle" fill="#172554" fontSize="16">{keys[i]}</text></g>)}
    </svg>;
}
