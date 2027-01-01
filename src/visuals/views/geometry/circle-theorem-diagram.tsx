import type {CircleTheoremProblem} from '../../../types/circle-theorem-problems.ts';
import type {PlaneCoordinatePair as Point} from '../../../types/geometry-problems.ts';

const mix = (a: Point, b: Point, t: number): Point => [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])];
const unit = (a: Point, b: Point): Point => { const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [(b[0] - a[0]) / length, (b[1] - a[1]) / length]; };

export function CircleTheoremDiagram({data, cyclic = false, answer = false}: {data: CircleTheoremProblem; cyclic?: boolean; answer?: boolean}) {
    const {center: o, radius, a, b, c, chordMidpoint: m, radiusEndpoint: p, tangentIntersection: t} = data;
    const role = cyclic ? 'cyclic-quadrilateral' : data.relation;
    const points: Record<string, Point> = {O: o}, lines: [Point, Point][] = [], dashed: [Point, Point][] = [], perpendicular: [Point, Point, Point][] = [];
    if (role === 'cyclic-quadrilateral') {
        const [A, B, C, D] = data.cyclic.vertices;
        Object.assign(points, {A, B, C, D}); lines.push([A,B],[B,C],[C,D],[D,A]);
    } else if (role === 'chord-radius') {
        Object.assign(points, {A:a, B:b, M:m, P:p}); lines.push([a,b],[o,p]); dashed.push([o,a],[o,b]); perpendicular.push([o,m,a]);
    } else if (role === 'radius-tangent') {
        Object.assign(points, {A:a, B:b});
        const normal = unit(o, a), tangent: Point = [-normal[1], normal[0]];
        const ends = [-0.9, 0.9].map(n => [a[0] + n * radius * tangent[0], a[1] + n * radius * tangent[1]] as Point);
        lines.push([o,a],[o,b],[ends[0]!,ends[1]!]); dashed.push([mix(a,b,-0.15),mix(a,b,1.15)]);
        if (answer) perpendicular.push([o,a,ends[1]!]);
    } else {
        Object.assign(points, {A:a, B:b, C:c}); lines.push([a,c],[b,c]);
        if (role === 'diameter-angle') {lines.push([a,b]); if (answer) perpendicular.push([a,c,b]);}
        else {
            dashed.push([o,a],[o,b]);
            if (role === 'circumscribed' && t) {points.T = t; lines.push([t,a],[t,b]); if (answer) perpendicular.push([o,a,t],[o,b,t]);}
        }
    }
    const extras = [...Object.values(points), ...lines.flat(), ...dashed.flat()];
    const xmin = Math.min(o[0] - radius, ...extras.map(x => x[0])), xmax = Math.max(o[0] + radius, ...extras.map(x => x[0]));
    const ymin = Math.min(o[1] - radius, ...extras.map(x => x[1])), ymax = Math.max(o[1] + radius, ...extras.map(x => x[1]));
    const scale = Math.min(290 / (xmax - xmin), 155 / (ymax - ymin)), R = radius * scale;
    const xy = (v: Point): Point => [174 + scale * (v[0] - (xmin + xmax) / 2), 99 - scale * (v[1] - (ymin + ymax) / 2)];
    const [ox, oy] = xy(o);
    const segment = ([x, y]: [Point, Point], i: number, auxiliary: boolean) => <line key={i} x1={xy(x)[0]} y1={xy(x)[1]} x2={xy(y)[0]} y2={xy(y)[1]}
        stroke={auxiliary ? '#475569' : '#1e3a8a'} strokeWidth={auxiliary ? 1.6 : 2} strokeDasharray={auxiliary ? '5 3' : undefined}/>;
    const intercepted = role === 'central-inscribed' || role === 'circumscribed';
    const start = data.arc.kind === 'major' ? b : a, end = data.arc.kind === 'major' ? a : b;
    const arc = (ratio: number) => 'M ' + xy(mix(o, start, ratio)).join(' ') + ' A ' + R * ratio + ' ' + R * ratio + ' 0 '
        + (data.arc.kind === 'major' ? '1' : '0') + ' 0 ' + xy(mix(o, end, ratio)).join(' ');
    const angleStudy = role === 'diameter-angle' ? data.angleStudy : undefined;
    return <svg viewBox="0 0 348 198" width="348" height="198" role="img" aria-label={'Circle diagram with labeled points ' + Object.keys(points).join(', ')}>
        <circle cx={ox} cy={oy} r={R} fill="#f8fafc" stroke="#64748b" strokeWidth="2"/>
        {dashed.map((s, i) => segment(s, i, true))}{lines.map((s, i) => segment(s, i, false))}
        {intercepted && <g fill="none" stroke="#047857"><path d={arc(1)} strokeWidth="3.5"/><path d={arc(0.23)} strokeWidth="2"/></g>}
        {perpendicular.map(([u, vertex, v], i) => {
            const origin = xy(vertex), first = unit(origin, xy(u)), second = unit(origin, xy(v));
            const offset = (j: number, k: number): Point => [origin[0] + 7 * (j * first[0] + k * second[0]), origin[1] + 7 * (j * first[1] + k * second[1])];
            return <polyline key={i} points={[offset(1,0),offset(1,1),offset(0,1)].map(z => z.join(',')).join(' ')} fill="none" stroke="#047857" strokeWidth="1.5"/>;
        })}
        {angleStudy && (['A', 'B'] as const).map(name => {
            const origin = xy(name === 'A' ? a : b);
            const first = unit(origin, xy(name === 'A' ? b : a)), second = unit(origin, xy(c));
            const direction = unit([0, 0], [first[0] + second[0], first[1] + second[1]]);
            const angle = name === angleStudy.givenVertex ? `${angleStudy.givenDegrees}°` : answer ? `${angleStudy.missingDegrees}°` : '?';
            return <text key={name} data-angle-vertex={name} x={origin[0] + 25 * direction[0]} y={origin[1] + 25 * direction[1]}
                fontSize={13} textAnchor="middle" dominantBaseline="central" fill="#075985" fontWeight="bold"
                stroke="white" strokeWidth="3" paintOrder="stroke">{angle}</text>;
        })}
        {Object.entries(points).map(([name, v]) => {
            const [x,y] = xy(v), outward = name === 'O' ? [-0.7,0.8] : name === 'M' ? unit(xy(p), xy(m)) : unit([ox,oy], [x,y]);
            return <g key={name}><circle cx={x} cy={y} r={2.5} fill="#172554"/>
                <text x={x + 12 * outward[0]!} y={y + 12 * outward[1]!} fontSize={14} textAnchor="middle" dominantBaseline="central"
                    fontWeight="600" fill="#172554" stroke="#fff" strokeWidth="3" paintOrder="stroke">{name}</text></g>;
        })}
    </svg>;
}
