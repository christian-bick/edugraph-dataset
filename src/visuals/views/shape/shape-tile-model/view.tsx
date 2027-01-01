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
type Material = NonNullable<ShapeTileModelViewConfig['material']>;
const key = (point: TriangleLatticePoint) => point.join(',');
const center = key(triangleLatticeCenter);
const neighbors = triangleLatticeNeighbors.map(key);
const project = ([column, row]: TriangleLatticePoint) => ({x: column + row / 2, y: row * Math.sqrt(3) / 2});

function validModel(data: PlaneModelPartsProblem): boolean {
    if (data.kind !== 'plane-model-parts'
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
    material: Material;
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

function TileWorkspace({data, material, completed}: {data: PlaneModelPartsProblem; material: Material; completed: boolean}) {
    const digital = material === 'digital-tiles';
    return <section className="rounded-lg border border-slate-200 bg-slate-50 p-4">
        {digital && <header className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2">
            <h2 className="font-semibold">Geometry software workspace</h2>
            <span className="text-sm">{completed ? 'Completed tiling' : 'Target outline'}</span>
        </header>}
        <svg viewBox="-1.3 -1.08 2.6 2.16" className="mx-auto h-56 max-w-full" aria-label="Target outline and tile workspace">
            <polygon points={polygonPoints(data.boundary.map(project))} fill="white" stroke="#334155" strokeWidth="0.055" />
            {completed && data.placedTiles.map((tile, index) => <polygon key={index} points={polygonPoints(tile.map(project))}
                data-placed-tile="true" fill={digital ? '#71b9e8' : '#38a85c'} stroke="#14532d" strokeWidth="0.04" />)}
        </svg>
        {(!completed || digital) && <>
            {digital && <p className="text-center text-sm font-semibold">Tile supply</p>}
            <TileTray pieces={data.placedTiles} material={material} used={completed ? data.placedTiles.length : 0} />
        </>}
        {digital && completed && <p className="mt-2 text-center font-semibold text-emerald-800">All tiles placed</p>}
    </section>;
}

export function ShapeTileModelCore({payload, config}: {config: ShapeTileModelViewConfig; payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const {problem: {data}, isSolutionView} = payload;
    const {material} = config;
    validateProblemData(VIEW_ID, data, ['kind', 'boundary', 'placedTiles']);
    if (material !== 'pattern-blocks' && material !== 'digital-tiles') throw new ViewValidationError(VIEW_ID, 'Choose physical pattern blocks or virtual geometric tiles.');
    if (!validModel(data)) throw new ViewValidationError(VIEW_ID, 'Expected a plane outline and an exact tile arrangement covering it.');

    return <main className="w-[740px] max-w-full rounded-xl bg-white p-5 font-sans text-slate-900">
        <p className="mb-3 text-center text-lg font-semibold">
            {material === 'digital-tiles' ? 'Sketch how the virtual tiles fit in the outline.' : 'Use all the triangular pattern blocks to fill the outline.'}
            {' Leave no gaps or overlaps.'}
        </p>
        <TileWorkspace data={data} material={material} completed={isSolutionView} />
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
