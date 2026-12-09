import type {PlaneCoordinatePair} from '../../../types/geometry-problems.ts';

export function ProofDiagram({points, outline, secondaryOutline, auxiliary = [], label, units, labelOffsets}: {
    points: Record<string, PlaneCoordinatePair>; outline: readonly string[]; auxiliary?: readonly (readonly [string, string])[];
    label: string; units?: number; secondaryOutline?: readonly string[]; labelOffsets?: Readonly<Record<string, PlaneCoordinatePair>>;
}) {
    const all = Object.values(points), xs = all.map(p => p[0]), ys = all.map(p => p[1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const scale = units ?? Math.min(163 / (x1 - x0 || 1), 88 / (y1 - y0 || 1));
    const project = ([x, y]: PlaneCoordinatePair) => [106 + (x - (x0 + x1) / 2) * scale, 63 - (y - (y0 + y1) / 2) * scale] as const;
    const center = project([outline.reduce((n, k) => n + points[k]![0] / outline.length, 0),
        outline.reduce((n, k) => n + points[k]![1] / outline.length, 0)]);
    return <svg viewBox="0 0 212 126" width="212" height="126" role="img" aria-label={label}>
        <polygon points={outline.map(k => project(points[k]!).join(',')).join(' ')} fill="#eff6ff" stroke="#1e3a8a" strokeWidth="2"/>
        {secondaryOutline && <polygon points={secondaryOutline.map(k => project(points[k]!).join(',')).join(' ')} fill="#ecfdf5" stroke="#047857" strokeWidth="2"/>}
        {auxiliary.map(([a, b]) => { const p = project(points[a]!), q = project(points[b]!);
            return <line key={a + b} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke="#047857" strokeWidth="2" strokeDasharray="5 3"/>; })}
        {Object.entries(points).map(([name, p]) => {
            const [x, y] = project(p), dx = x - center[0], dy = y - center[1], length = Math.hypot(dx, dy) || 1;
            return <g key={name}><circle cx={x} cy={y} r="2" fill="#172554"/>
                <text x={x + (labelOffsets?.[name]?.[0] ?? 12 * dx / length)} y={y + (labelOffsets?.[name]?.[1] ?? 12 * dy / length)} textAnchor="middle" dominantBaseline="central"
                    fontSize="13" fontWeight="600" fill="#172554">{name}</text></g>;
        })}
    </svg>;
}
