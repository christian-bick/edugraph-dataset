import {useState} from 'react';
import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {type PlaneModelTriangle, triangleLatticeCenter, triangleLatticeNeighbors, type TriangleLatticePoint} from '../../../../types/plane-model-parts.ts';
import {isDenseArray, isSafeInteger} from '../../../../types/problem-guards/values.ts';
import type {PlaneModelPartsProblem} from '../../../../types/problems.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {polygonPoints} from '../../measure/volume-unit-cube-helpers.ts';
import {withConfig} from '../../withConfig.tsx';
import {type ShapeTileModelViewConfig, ShapeTileModelViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'shape-tile-model';
const key = (point: TriangleLatticePoint) => point.join(',');
const center = key(triangleLatticeCenter);
const neighbors = triangleLatticeNeighbors.map(key);
const project = ([column, row]: TriangleLatticePoint) => ({x: column + row / 2, y: row * Math.sqrt(3) / 2});

function validModel(data: PlaneModelPartsProblem): boolean {
    if (data.kind !== 'plane-model-parts' || data.material !== 'pattern-blocks' && data.material !== 'digital-tiles'
        || !isDenseArray(data.boundary) || !isDenseArray(data.placedTiles) || ![2, 3, 6].includes(data.placedTiles.length)) return false;
    const point = (value: unknown): value is TriangleLatticePoint => isDenseArray(value) && value.length === 2 && value.every(isSafeInteger);
    if (!data.boundary.every(point) || !data.placedTiles.every(tile => isDenseArray(tile) && tile.length === 3 && tile.every(point))) return false;
    const start = neighbors.indexOf(key(data.placedTiles[0]![1]));
    if (start < 0) return false;
    const count = data.placedTiles.length;
    const rim = Array.from({length: count + 1}, (_, index) => neighbors[(start + index) % 6]!);
    const expected = count === 6 ? rim.slice(0, -1) : [center, ...rim];
    return data.boundary.length === expected.length && data.boundary.every((value, index) => key(value) === expected[index])
        && data.placedTiles.every((tile, index) => key(tile[0]) === center && key(tile[1]) === rim[index] && key(tile[2]) === rim[index + 1]);
}

function TileTray({pieces, material, used}: {
    pieces: readonly PlaneModelTriangle[];
    material: PlaneModelPartsProblem['material'];
    used: number;
}) {
    const fill = material === 'pattern-blocks' ? '#38a85c' : '#71b9e8';
    return <div data-role="tile-tray" className="mx-auto flex min-h-12 flex-wrap justify-center gap-2">
        {pieces.map((tile, index) => (
            <svg key={index} className="h-12 w-12" viewBox="-1.08 -1.08 2.16 2.16" role="img"
                aria-label={index < used ? 'Equilateral triangle tile, placed' : 'Equilateral triangle tile, available'}>
                <polygon points={polygonPoints(tile.map(project))} stroke="#14532d" strokeWidth="0.045" fill={index < used ? 'white' : fill} />
            </svg>
        ))}
    </div>;
}

function TileWorkspace({data, completed}: {data: PlaneModelPartsProblem; completed: boolean}) {
    const digital = data.material === 'digital-tiles';
    const allTiles = data.placedTiles.map((_, index) => index);
    const [moves, setMoves] = useState<number[]>(() => digital && completed ? allTiles : []);
    const shown = completed && !digital ? allTiles : moves;
    const toggleTile = (index: number) => setMoves(previous => previous.includes(index)
        ? previous.filter(tile => tile !== index) : [...previous, index]);
    return <section className="rounded-lg border border-slate-200 bg-slate-50 p-4">
        {digital && <header className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2">
            <h2 className="font-semibold">Geometry software workspace</h2>
            <div className="flex gap-2 text-sm">
                <button type="button" className="rounded border border-slate-400 px-2 py-1 disabled:opacity-50" disabled={moves.length === 0}
                    onClick={() => setMoves(previous => previous.slice(0, -1))}>Undo tile</button>
                <button type="button" className="rounded border border-slate-400 px-2 py-1 disabled:opacity-50" disabled={moves.length === 0}
                    onClick={() => setMoves([])}>Clear tiles</button>
            </div>
        </header>}
        {digital && <p className="mt-2 text-sm">Select a position to place or remove a tile.</p>}
        <svg viewBox="-1.3 -1.08 2.6 2.16" className="mx-auto h-56 max-w-full" aria-label="Target outline and tile workspace">
            <polygon points={polygonPoints(data.boundary.map(project))} fill="white" stroke="#334155" strokeWidth="0.055" />
            {data.placedTiles.map((tile, index) => {
                const visible = shown.includes(index);
                if (!visible && !digital) return null;
                return <polygon key={index} points={polygonPoints(tile.map(project))}
                    data-placed-tile={visible ? 'true' : undefined}
                    fill={visible ? (digital ? '#71b9e8' : '#38a85c') : 'transparent'}
                    stroke={visible ? '#14532d' : 'none'} strokeWidth="0.04"
                    className={digital ? 'cursor-pointer hover:fill-sky-200 focus:fill-sky-200' : undefined}
                    role={digital ? 'button' : undefined} tabIndex={digital ? 0 : undefined}
                    aria-label={digital ? `${visible ? 'Remove tile from' : 'Place tile in'} position ${index + 1}` : undefined}
                    aria-pressed={digital ? visible : undefined}
                    onClick={digital ? () => toggleTile(index) : undefined}
                    onKeyDown={digital ? event => {
                        if (event.key === 'Enter' || event.key === ' ') {
                            event.preventDefault();
                            toggleTile(index);
                        }
                    } : undefined} />;
            })}
        </svg>
        {(!completed || digital) && <>
            {digital && <p className="text-center text-sm font-semibold">Tile supply</p>}
            <TileTray pieces={data.placedTiles} material={data.material} used={digital ? shown.length : 0} />
        </>}
        {digital && shown.length === allTiles.length && <p className="mt-2 text-center font-semibold text-emerald-800" role="status">All tiles placed</p>}
    </section>;
}

export function ShapeTileModelCore({payload}: {config: ShapeTileModelViewConfig; payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const {problem: {data}, isSolutionView, seed} = payload;
    validateProblemData(VIEW_ID, data, ['kind', 'material', 'boundary', 'placedTiles']);
    if (!validModel(data)) throw new ViewValidationError(VIEW_ID, 'Expected a plane outline and an exact tile arrangement covering it.');

    return <main className="w-[740px] max-w-full rounded-xl bg-white p-5 font-sans text-slate-900">
        <p className="mb-3 text-center text-lg font-semibold">
            {data.material === 'digital-tiles' ? 'Select positions in the outline to place all the virtual tiles.' : 'Use all the triangular pattern blocks to fill the outline.'}
            {' Leave no gaps or overlaps.'}
        </p>
        <TileWorkspace key={`${seed}:${data.material}:${isSolutionView}`} data={data} completed={isSolutionView} />
        {isSolutionView && <p className="mt-3 rounded-lg bg-emerald-50 p-3 text-center font-semibold text-emerald-950" data-role="tile-solution">
            The triangle edges meet and cover the entire outline.
        </p>}
    </main>;
}

export const ShapeTileModel = withConfig(ShapeTileModelViewSchema, ShapeTileModelCore);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        root ??= createRoot(container);
        root.render(<ShapeTileModel payload={payload} />);
    };
}
