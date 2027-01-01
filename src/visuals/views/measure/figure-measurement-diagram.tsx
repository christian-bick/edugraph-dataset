import type {FigureMeasurementSceneProblem, MeasurableRightTriangle} from '../../../types/figure-measurement-scene.ts';
import {exactSideValue} from '../../../types/problem-guards/figure-measurement-scene.ts';
import {targetFigureVertices, type FigureMeasurementWorkspace, type FigureVertex} from './figure-measurement-workspace.ts';

type Point = Readonly<{x: number; y: number}>;
type Vertex = Point & Readonly<{name: FigureVertex}>;
type DiagramTriangle = Readonly<{vertices: readonly [Vertex, Vertex, Vertex]; measured: boolean}>;
const width = 560;
const height = 246;
const margin = 44;
const gap = 64;

const dimensions = (triangle: MeasurableRightTriangle) => ({
    width: exactSideValue(triangle.sides.adjacent), height: exactSideValue(triangle.sides.opposite)
});

function layout(data: FigureMeasurementSceneProblem): DiagramTriangle[] {
    const first = dimensions(data.triangle);
    const second = data.method === 'similarity' ? dimensions(data.image) : undefined;
    const gapWidth = second ? gap : 0;
    const total = first.width + (second?.width ?? 0);
    const scale = Math.min((width - 2 * margin - gapWidth) / total, (height - 2 * margin) / Math.max(first.height, second?.height ?? 0));
    const start = (width - total * scale - gapWidth) / 2;
    const bottom = height - margin;
    const triangle = (shape: {width: number; height: number}, left: number,
        [a, b, c]: readonly [FigureVertex, FigureVertex, FigureVertex], measured: boolean): DiagramTriangle => {
        const right = left + shape.width * scale;
        return {vertices: [{name: a, x: left, y: bottom}, {name: b, x: right, y: bottom},
            {name: c, x: right, y: bottom - shape.height * scale}], measured};
    };
    const original = triangle(first, start, ['A', 'B', 'C'], !second);
    return second ? [original, triangle(second, start + first.width * scale + gap, ['D', 'E', 'F'], true)] : [original];
}

function TriangleEdges({triangle, data, state}: {
    triangle: DiagramTriangle;
    data: FigureMeasurementSceneProblem;
    state: FigureMeasurementWorkspace;
}) {
    const [a, b, c] = triangle.vertices;
    const target = targetFigureVertices(data);
    const corner = Math.min(10, (b.x - a.x) / 4, (b.y - c.y) / 4);
    const degrees = data.method === 'similarity' ? data.image.angleDegrees : data.triangle.angleDegrees;
    const theta = degrees * Math.PI / 180;
    const radius = Math.min(35, (b.x - a.x) / 2);
    const measureAngle = triangle.measured && data.goal.kind === 'angle' && state.constructed;
    const accent = state.measured ? '#047857' : '#1d4ed8';
    const resultText = state.measured ? '#064e3b' : '#1e3a8a';
    return <g>
        {[[a, b], [b, c], [c, a]].map(([from, to], index) => {
            const missing = triangle.measured && data.goal.kind === 'length' && target.includes(from!.name) && target.includes(to!.name);
            if (missing && !state.constructed) return null;
            return <g key={index}>
                <line x1={from!.x} y1={from!.y} x2={to!.x} y2={to!.y} stroke={missing ? accent : '#475569'}
                    strokeWidth={missing ? 3.4 : 2} data-role={missing ? 'constructed-segment' : undefined} />
                {missing && state.measured && <text x={(from!.x + to!.x) / 2 + 11} y={(from!.y + to!.y) / 2 - 9}
                    fill={resultText} stroke="white" strokeWidth="3" paintOrder="stroke" fontSize="12" fontWeight="600">
                    {data.goal.toolValue.toFixed(2)} cm
                </text>}
            </g>;
        })}
        <path d={`M ${b.x - corner} ${b.y} v ${-corner} h ${corner}`} fill="none" stroke="#475569" strokeWidth="1.5" />
        {measureAngle && <g data-role="constructed-angle">
            <path d={`M ${a.x + radius} ${a.y} A ${radius} ${radius} 0 0 0 ${a.x + radius * Math.cos(theta)} ${a.y - radius * Math.sin(theta)}`}
                fill="none" stroke={accent} strokeWidth="3" />
            {state.measured && <text x={a.x + radius + 10} y={a.y - 7} fill={resultText} stroke="white" strokeWidth="3"
                paintOrder="stroke" fontSize="12" fontWeight="600">{data.goal.toolValue.toFixed(2)}°</text>}
        </g>}
    </g>;
}

export function FigureMeasurementDiagram({data, state, onPoint}: {
    data: FigureMeasurementSceneProblem;
    state: FigureMeasurementWorkspace;
    onPoint?: (point: FigureVertex) => void;
}) {
    const triangles = layout(data);
    return <svg viewBox={`0 0 ${width} ${height}`} className="mx-auto block w-full max-w-[560px] rounded-lg border border-slate-300 bg-white"
        role={onPoint && !state.constructed ? 'group' : 'img'} aria-label="Right-triangle construction workspace" data-role="figure-workspace">
        {triangles.map((triangle, index) => <g key={index}>
            <TriangleEdges triangle={triangle} data={data} state={state} />
            {triangle.vertices.map(({name, x, y}, vertex) => {
                const interactive = !!onPoint && !state.constructed && triangle.measured;
                const selected = state.points.includes(name);
                return <g key={name}>
                    {interactive && <circle cx={x} cy={y} r={13} fill="transparent" role="button" tabIndex={0}
                        aria-label={`Select point ${name}`} aria-pressed={selected} className="cursor-pointer"
                        onClick={() => onPoint?.(name)} onKeyDown={event => {
                            if (event.key === 'Enter' || event.key === ' ') {
                                event.preventDefault();
                                onPoint?.(name);
                            }
                        }} />}
                    <circle cx={x} cy={y} r={5} fill={selected ? state.measured ? '#047857' : '#1d4ed8' : 'white'}
                        stroke={state.measured ? '#047857' : '#1d4ed8'} strokeWidth="1.5" pointerEvents="none" />
                    <text x={x + (vertex === 0 ? -9 : 9)} y={y + (vertex === 2 ? -7 : 12)} textAnchor={vertex === 0 ? 'end' : 'start'}
                        fontSize="13" fontWeight="600" fill="#1e293b" pointerEvents="none">{name}</text>
                </g>;
            })}
        </g>)}
    </svg>;
}
