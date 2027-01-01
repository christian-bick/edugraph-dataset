import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import type {LineSymmetryCoordinate, ShapeLineSymmetryProblem} from '../../../../types/problems.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {axisEndpoints, isValidShapeLineSymmetryProblem} from '../shape-line-symmetry-helpers.ts';
import {type ShapeExplainReflectionSymmetryViewConfig, ShapeExplainReflectionSymmetryViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'shape-explain-reflection-symmetry';
const vertexName = (index: number) => String.fromCharCode(65 + index);
const pairColor = '#0369a1';
const fixedColor = '#b45309';

function reflectionProof(data: ShapeLineSymmetryProblem) {
    if (!isValidShapeLineSymmetryProblem(data)) {
        throw new ViewValidationError(VIEW_ID, 'The figure catalogue must contain complete, valid reflection correspondences.');
    }
    const witness = data.reflectionWitness;
    if (!witness) throw new ViewValidationError(VIEW_ID, 'Expected one supplied symmetry axis for the given figure.');
    const figure = data.figures.find(candidate => candidate.kind === witness.figureKind);
    const axis = figure?.validAxes[witness.axisIndex];
    if (!figure || !axis) throw new ViewValidationError(VIEW_ID, 'Expected one supplied symmetry axis for the given figure.');
    const fixed = axis.correspondences.filter(pair => pair.firstVertex === pair.secondVertex).map(pair => pair.firstVertex);
    const exchanged = axis.correspondences.filter(pair => pair.firstVertex !== pair.secondVertex);
    const endpoints = axisEndpoints(axis, figure);
    if (!fixed.length || !exchanged.length || endpoints === null) {
        throw new ViewValidationError(VIEW_ID, 'The marked axis must have fixed vertices and reflected vertex pairs.');
    }
    return {figure, fixed, exchanged, endpoints};
}

function PairGuide({first, second}: {first: LineSymmetryCoordinate; second: LineSymmetryCoordinate}) {
    const dx = second.x - first.x, dy = second.y - first.y;
    const length = Math.hypot(dx, dy), ux = dx / length, uy = dy / length;
    const midpoint = {x: (first.x + second.x) / 2, y: (first.y + second.y) / 2};
    const angleMark = [
        [midpoint.x + ux * 3, midpoint.y + uy * 3],
        [midpoint.x + (ux - uy) * 3, midpoint.y + (uy + ux) * 3],
        [midpoint.x - uy * 3, midpoint.y + ux * 3]
    ].map(point => point.join(',')).join(' ');
    return (
        <g data-role="reflected-pair-guide" stroke={pairColor}>
            <line x1={first.x} y1={first.y} x2={second.x} y2={second.y} strokeWidth="1.25" />
            <polyline points={angleMark} fill="none" strokeWidth="0.9" />
            {[0.25, 0.75].map(fraction => {
                const x = first.x + dx * fraction, y = first.y + dy * fraction;
                return <line key={fraction} x1={x - uy * 2.1} y1={y + ux * 2.1}
                    x2={x + uy * 2.1} y2={y - ux * 2.1} strokeWidth="1.15" />;
            })}
        </g>
    );
}

interface CoreProps {
    config: ShapeExplainReflectionSymmetryViewConfig;
    payload: ViewRenderPayload<typeof VIEW_ID>;
}

export function ShapeExplainReflectionSymmetryCore({payload}: CoreProps) {
    const {problem: {data}, isSolutionView} = payload;
    const {figure, fixed, exchanged, endpoints: [start, end]} = reflectionProof(data);
    const points = figure.vertices.map(point => `${point.x},${point.y}`).join(' ');
    const center = figure.vertices.reduce((sum, point) => ({
        x: sum.x + point.x / figure.vertices.length, y: sum.y + point.y / figure.vertices.length
    }), {x: 0, y: 0});

    return (
        <main className="w-[660px] max-w-full rounded-2xl bg-white p-7 font-sans text-slate-800">
            <h1 className="text-center text-xl font-bold leading-relaxed">
                Explain in words how reflection across the dashed fold line maps the whole figure onto itself.
            </h1>
            <p className="mt-1 text-center text-slate-600">Describe what happens to each marked vertex.</p>
            <svg viewBox="0 0 100 100" className="mx-auto mt-3 h-[310px] w-full max-w-[410px]"
                role="img" aria-label="Lettered polygon and its dashed reflection axis">
                <polygon points={points} fill="#e0f2fe" stroke="#334155" strokeWidth="1.45" strokeLinejoin="round" />
                <line x1={start.x} y1={start.y} x2={end.x} y2={end.y} stroke="#7c3aed" strokeWidth="1.1"
                    strokeDasharray="3 2" data-role="given-reflection-axis" />
                {isSolutionView && exchanged.map(({firstVertex, secondVertex}) => (
                    <PairGuide key={firstVertex} first={figure.vertices[firstVertex]!} second={figure.vertices[secondVertex]!} />
                ))}
                {figure.vertices.map(({x, y}, index) => {
                    const length = Math.hypot(x - center.x, y - center.y);
                    const fixedPoint = isSolutionView && fixed.includes(index);
                    const color = isSolutionView ? fixedPoint ? fixedColor : pairColor : '#334155';
                    return (
                        <g key={index} data-role="marked-vertex" data-fixed={fixedPoint || undefined}>
                            <circle cx={x} cy={y} r={fixedPoint ? 1.8 : 1.3} fill={color} />
                            <text x={x + 5.2 * (x - center.x) / length} y={y + 5.2 * (y - center.y) / length}
                                textAnchor="middle" dominantBaseline="middle" fontSize="5" fontWeight="700"
                                fill={color} stroke="white" strokeWidth="1.1" paintOrder="stroke">{vertexName(index)}</text>
                        </g>
                    );
                })}
            </svg>
            {isSolutionView && (
                <div className="grid gap-2 rounded-xl bg-emerald-50 p-4 leading-relaxed text-emerald-950" data-role="reflection-explanation">
                    <p className="text-amber-900">
                        <strong>{fixed.map(vertexName).join(' and ')}</strong> {fixed.length === 1 ? 'stays' : 'stay'} in place on the fold line.
                    </p>
                    <p className="text-sky-900">
                        <strong>{exchanged.map(({firstVertex, secondVertex}) =>
                            `${vertexName(firstVertex)} and ${vertexName(secondVertex)}`).join(', ')}</strong> swap places.
                        The vertices in each pair are on opposite sides at the same distance from the line, measured at a right angle to it.
                    </p>
                    <p>Each straight side lands on the side between its reflected endpoints. The reflected outline and the original outline coincide.</p>
                </div>
            )}
        </main>
    );
}

export const ShapeExplainReflectionSymmetry = withConfig(ShapeExplainReflectionSymmetryViewSchema, ShapeExplainReflectionSymmetryCore);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<ShapeExplainReflectionSymmetry payload={payload} />);
    };
}
