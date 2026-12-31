import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {cubeBuildingCells, isCubeBuildingPlanProblem} from '../../../../types/problem-guards/cube-building-plan.ts';
import type {CubeBuildingGrid, UnitCubeCell} from '../../../../types/problems.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {polygonPoints} from '../../measure/volume-unit-cube-helpers.ts';
import {type MatchBuildingViewViewConfig, MatchBuildingViewViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'match-building-view';
const letters = ['A', 'B', 'C'] as const;
const optionOrders = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [2, 0, 1], [1, 2, 0], [2, 1, 0]] as const;
const gridLines = [0, 1, 2, 3];
const cubeEdge = 36;
const rowOffset = 14;

/** The front is orthographic. Rows farther back shift up and right. */
const project = (column: number, row: number, layer: number) => ({
    x: 30 + column * cubeEdge + (3 - row) * rowOffset,
    y: 156 - layer * cubeEdge - (3 - row) * rowOffset
});

const viewingDepth = ({column, row, layer}: UnitCubeCell) => row * cubeEdge + (column + layer) * rowOffset;

function CubeFaces({cell: {column, row, layer}, grid}: {cell: UnitCubeCell; grid: CubeBuildingGrid}) {
    const hasCube = (c: number, r: number, z: number) => (grid[r]?.[c] ?? 0) > z;
    const p = (c: number, r: number, z: number) => project(column + c, row + r, layer + z);
    const faces = [
        {name: 'top', visible: !hasCube(column, row, layer + 1), color: '#bfdbfe',
            corners: [p(0, 0, 1), p(1, 0, 1), p(1, 1, 1), p(0, 1, 1)]},
        {name: 'right', visible: !hasCube(column + 1, row, layer), color: '#60a5fa',
            corners: [p(1, 0, 0), p(1, 1, 0), p(1, 1, 1), p(1, 0, 1)]},
        {name: 'front', visible: !hasCube(column, row + 1, layer), color: '#93c5fd',
            corners: [p(0, 1, 0), p(1, 1, 0), p(1, 1, 1), p(0, 1, 1)]}
    ];
    return (
        <g data-cube={`${row},${column},${layer}`}>
            {faces.filter(face => face.visible).map(({name, color, corners}) => (
                <polygon key={name} data-face={name} points={polygonPoints(corners)} fill={color}
                    stroke="#334155" strokeWidth="1.4" strokeLinejoin="round" />
            ))}
        </g>
    );
}

function BuildingDrawing({grid, letter}: {grid: CubeBuildingGrid; letter: string}) {
    const cubes = cubeBuildingCells(grid).sort((a, b) => viewingDepth(a) - viewingDepth(b));
    return (
        <svg viewBox="0 0 210 197" className="mx-auto h-[205px] w-full max-w-[218px]" role="img"
            aria-label={`Building ${letter} from the marked front`}>
            <g stroke="#cbd5e1" strokeWidth="1" fill="none">
                {gridLines.map(index => (
                    <g key={index}>
                        <polyline points={polygonPoints([project(index, 0, 0), project(index, 3, 0)])} />
                        <polyline points={polygonPoints([project(0, index, 0), project(3, index, 0)])} />
                    </g>
                ))}
            </g>
            <line x1="30" x2="138" y1="156" y2="156" stroke="#64748b" strokeWidth="2" data-role="building-front-edge" />
            {cubes.map(cube => (
                <CubeFaces key={`${cube.row},${cube.column},${cube.layer}`} cell={cube} grid={grid} />
            ))}
            <path d="M84 176 V162 M79 167 L84 162 L89 167" fill="none" stroke="#475569" strokeWidth="1.8" />
            <text x="84" y="191" textAnchor="middle" fill="#334155" fontSize="13" fontWeight="700">Front</text>
        </svg>
    );
}

function BuildingPlan({plan, solution}: {plan: CubeBuildingGrid; solution: boolean}) {
    return (
        <figure className="w-fit rounded-xl border border-slate-300 bg-slate-50 p-4 text-center">
            <figcaption className="mb-2 font-bold">Building plan</figcaption>
            <table className="border-collapse" aria-label="Plan showing the height of each stack of cubes" data-role="building-plan">
                <tbody>
                    {plan.map((row, rowIndex) => (
                        <tr key={rowIndex} data-plan-row={rowIndex}>
                            {row.map((height, column) => (
                                <td key={column} data-plan-height={height}
                                    className={solution && rowIndex === 2
                                        ? 'size-11 border border-slate-400 bg-emerald-100 font-mono text-lg font-bold'
                                        : 'size-11 border border-slate-400 bg-white font-mono text-lg font-bold'}>
                                    {height}
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
            <div className="mt-1 text-center text-sm font-bold text-slate-700" data-role="plan-front">↑ Front</div>
        </figure>
    );
}

export function MatchBuildingViewCore({payload}: {
    config: MatchBuildingViewViewConfig;
    payload: ViewRenderPayload<typeof VIEW_ID>;
}) {
    const {problem: {data}, seed, isSolutionView} = payload;
    validateProblemData(VIEW_ID, data, ['kind', 'plan', 'alternatives']);
    if (!isCubeBuildingPlanProblem(data)) {
        throw new ViewValidationError(VIEW_ID, 'Expected one oriented cube plan and two distinct comparable buildings.');
    }

    const order = optionOrders[(seed >>> 0) % optionOrders.length]!;
    const buildings = [data.plan, ...data.alternatives] as const;
    const correctChoice = letters[order.indexOf(0)];
    const [left, middle, right] = data.plan[2];

    return (
        <main className="w-[1000px] max-w-full space-y-4 rounded-2xl bg-white p-6 font-sans text-slate-900">
            <h1 className="text-center text-xl font-bold">Which cube building matches the plan?</h1>
            <div className="flex flex-wrap items-center justify-center gap-4">
                <BuildingPlan plan={data.plan} solution={isSolutionView} />
                <p className="max-w-[360px] leading-relaxed">
                    Each number tells how many cubes are in that stack. A zero marks an empty square. Use the same front edge in every view.
                </p>
            </div>
            <div className="grid gap-3 min-[650px]:grid-cols-3">
                {order.map((building, index) => {
                    const selected = isSolutionView && building === 0;
                    const letter = letters[index]!;
                    return (
                        <section key={building} data-option={letter} data-selected={selected || undefined}
                            className={selected
                                ? 'rounded-xl border-2 border-emerald-500 bg-emerald-50 p-3'
                                : 'rounded-xl border-2 border-slate-200 bg-slate-50 p-3'}>
                            <h2 className="font-bold">{letter}{selected && ' · Match'}</h2>
                            <BuildingDrawing grid={buildings[building]} letter={letter} />
                        </section>
                    );
                })}
            </div>
            {isSolutionView && (
                <p className="rounded-lg bg-emerald-50 p-4 font-semibold text-emerald-950" data-role="building-match-explanation">
                    {`Building ${correctChoice} matches. The front row has heights ${left}, ${middle}, and ${right} from left to right. The remaining stacks also match the plan’s positions and heights.`}
                </p>
            )}
        </main>
    );
}

export const MatchBuildingView = withConfig(MatchBuildingViewViewSchema, MatchBuildingViewCore);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<MatchBuildingView payload={payload} />);
    };
}
