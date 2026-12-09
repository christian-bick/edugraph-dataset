import type {
    ConstructionCircle,
    ConstructionMark,
    ConstructionPoint,
    ConstructionStroke,
    EuclideanConstructionProblem
} from '../../../../types/euclidean-construction-problems.ts';

type Point = ConstructionPoint;
const width = 560;
const length = (a: Point, b: Point) => Math.hypot(b.x - a.x, b.y - a.y);
const normalized = (a: Point, b: Point) => {
    const d = length(a, b);
    return {x: (b.x - a.x) / d, y: (b.y - a.y) / d};
};
const move = (a: Point, unit: Point, d: number) => ({x: a.x + unit.x * d, y: a.y + unit.y * d});
const xy = (p: Point) => p.x + ',' + p.y;

function annotation(mark: ConstructionMark, at: (id: string) => Point, equilateral: boolean) {
    if (mark.kind === 'right-angle') {
        const [a, o, b] = mark.corner.map(at),
            p = move(o!, normalized(o!, a!), 10),
            q = move(o!, normalized(o!, b!), 10);
        return <polyline points={[p, {x: p.x + q.x - o!.x, y: p.y + q.y - o!.y}, q].map(xy).join(' ')} fill="none" />;
    }
    if (mark.kind === 'equal-angle')
        return mark.angles.map(([a, o, b]) => {
            const v = at(o),
                first = move(v, normalized(v, at(a)), 16),
                last = move(v, normalized(v, at(b)), 16);
            const sweep = (first.x - v.x) * (last.y - v.y) - (first.y - v.y) * (last.x - v.x) > 0 ? 1 : 0;
            return <path key={a + o + b} d={'M ' + xy(first) + ' A 16 16 0 0 ' + sweep + ' ' + xy(last)} fill="none" />;
        });
    const parallel = mark.kind === 'parallel';
    return (parallel ? mark.lines : mark.segments).map(([a, b]) => {
        const p = at(a),
            q = at(b),
            // In ACE the diameter AD crosses side CE at its midpoint.
            anchor = equilateral && !parallel
                ? {x: (2 * p.x + q.x) / 3, y: (2 * p.y + q.y) / 3}
                : {x: (p.x + q.x) / 2, y: (p.y + q.y) / 2};
        const along = normalized(p, q),
            across = {x: -along.y, y: along.x};
        const start = move(anchor, across, 5),
            end = move(anchor, across, -5);
        return (
            <polyline
                key={a + b}
                data-equal-side={parallel ? undefined : a + b}
                points={(parallel ? [start, move(anchor, along, 6), end] : [start, end]).map(xy).join(' ')}
                fill="none"
            />
        );
    });
}

export function ConstructionDiagram({
    data,
    answer,
    paper
}: {
    data: EuclideanConstructionProblem;
    answer: boolean;
    paper: boolean;
}) {
    const circleTask = Boolean(data.resultCircles?.length) || data.result === 'exterior-tangent';
    const equilateral = data.result === 'inscribed-triangle';
    const foldedCopy = paper && data.result === 'copy-segment';
    const resultColor = equilateral || foldedCopy ? '#047857' : '#1d4ed8';
    const height = circleTask ? 310 : 235;
    const all = Object.values(data.points);
    for (const c of [...(data.givenCircles ?? []), ...(data.resultCircles ?? [])]) {
        const o = data.points[c.center]!,
            r = length(data.points[c.span[0]]!, data.points[c.span[1]]!);
        all.push({x: o.x - r, y: o.y - r}, {x: o.x + r, y: o.y + r});
    }
    const xs = all.map(p => p.x),
        ys = all.map(p => p.y);
    const x0 = Math.min(...xs),
        x1 = Math.max(...xs),
        y0 = Math.min(...ys),
        y1 = Math.max(...ys);
    const scale = Math.min((width - 105) / Math.max(x1 - x0, 1), (height - 61) / Math.max(y1 - y0, 1));
    const at = (id: string) => {
        const p = data.points[id]!;
        return {x: width / 2 + (p.x - (x0 + x1) / 2) * scale, y: height / 2 - (p.y - (y0 + y1) / 2) * scale};
    };
    const path = (s: ConstructionStroke, color: string, thickness: number, dash?: string) => {
        const [a, b] = s.through.map(at),
            unit = normalized(a!, b!);
        const start = s.kind === 'line' ? move(a!, unit, -width * 2) : a!;
        const end = s.kind === 'segment' ? b! : move(b!, unit, width * 2);
        return (
            <line
                key={s.id}
                data-stroke={s.id}
                x1={start.x}
                y1={start.y}
                x2={end.x}
                y2={end.y}
                stroke={color}
                strokeWidth={thickness}
                strokeDasharray={dash}
            />
        );
    };
    const circle = (c: ConstructionCircle, role: 'given' | 'result' | 'auxiliary' = 'auxiliary') => {
        const center = at(c.center),
            [a, b] = c.span.map(at);
        return (
            <circle
                key={c.id}
                cx={center.x}
                cy={center.y}
                r={length(a!, b!)}
                fill="none"
                stroke={role === 'given' ? '#334155' : role === 'result' ? '#1d4ed8' : '#64748b'}
                strokeWidth={role === 'auxiliary' ? 1.25 : role === 'given' ? 2 : 2.4}
                strokeDasharray={role === 'auxiliary' ? '4 3' : undefined}
            />
        );
    };
    const labels = new Set(data.givenPoints);
    if (answer) {
        for (const step of data.steps) {
            if (step.kind === 'intersection') for (const name of step.points) labels.add(name);
            if (step.kind === 'fold') for (const [, name] of step.images) labels.add(name);
        }
        for (const name of data.resultPoints) labels.add(name);
    }
    return (
        <svg
            viewBox={`0 0 ${width} ${height}`}
            className={circleTask ? 'w-full max-h-[295px]' : 'w-full max-h-[230px]'}
            role="img"
            aria-label={paper ? 'Marked folding sheet with the given objects' : 'Euclidean construction diagram'}
        >
            <defs>
                <clipPath id="construction-workspace">
                    <rect x="3" y="3" width={width - 6} height={height - 6} />
                </clipPath>
            </defs>
            <rect
                x="3"
                y="3"
                width={width - 6}
                height={height - 6}
                rx="3"
                fill={paper ? '#fff8e6' : '#f8fafc'}
                stroke={paper ? '#997b45' : '#cbd5e1'}
            />
            <g clipPath="url(#construction-workspace)">
                {data.givenStrokes.map(s => path(s, '#334155', 2))}
                {data.givenCircles?.map(c => circle(c, 'given'))}
                {answer &&
                    data.steps.map(s => {
                        if (s.kind === 'circle') return circle(s);
                        if (s.kind === 'fold') return path({id: s.id, kind: 'line', through: s.axis}, '#9a4a12', 2, '7 4');
                        if (s.kind === 'line' || s.kind === 'ray' || s.kind === 'segment')
                            return path(s, '#64748b', 1.5, '4 3');
                        return null;
                    })}
                {answer && data.resultStrokes.map(s => path(s, resultColor, 2.4, paper ? '8 3' : undefined))}
                {answer && data.resultCircles?.map(c => circle(c, 'result'))}
                {answer && foldedCopy && data.steps.map(step => {
                    if (step.kind !== 'fold' || step.id === 'OY') return null;
                    const p = at(step.axis[1]);
                    return <text key={step.id} x={p.x + 7} y={p.y - 5} fill="#813808" fontSize="13"
                        fontWeight="600" paintOrder="stroke" stroke="#fff8e6" strokeWidth="3">{step.id}</text>;
                })}
                {answer &&
                    data.marks.map((mark, i) => (
                        <g key={i} stroke="#0f766e" strokeWidth="2">
                            {annotation(mark, at, equilateral)}
                        </g>
                    ))}
                {[...labels].map(name => {
                    const p = at(name);
                    return (
                        <g key={name}>
                            <circle
                                cx={p.x}
                                cy={p.y}
                                r={answer && data.resultPoints.includes(name) ? 4.1 : 3.2}
                                fill={answer && data.resultPoints.includes(name) ? resultColor : '#1e293b'}
                            />
                            <text
                                x={p.x + 6}
                                y={p.y - 6}
                                fontSize="13"
                                fontWeight="600"
                                fill="#172554"
                                paintOrder="stroke"
                                stroke="#fff"
                                strokeWidth="3"
                            >
                                {name}
                            </text>
                        </g>
                    );
                })}
            </g>
        </svg>
    );
}
