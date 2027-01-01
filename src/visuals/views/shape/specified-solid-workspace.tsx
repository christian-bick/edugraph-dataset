import {useState} from 'react';
import type {DimensionedSolidModelProblem} from '../../../types/dimensioned-solid-model.ts';
import {modelFaces, modelPoints, SpecifiedSolidScene, type ModelFace, type ModelPoint} from './specified-solid-figures.tsx';

type Coordinates = readonly [x: string, y: string, z: string];
type VertexEditor = Readonly<Record<string, Coordinates>>;
const axes = ['x', 'y', 'z'] as const;
const field = 'w-14 rounded border border-slate-400 bg-white px-1 py-0.5 text-center';
const command = 'rounded border border-indigo-400 bg-white px-2 py-1 text-sm font-medium text-indigo-900 disabled:opacity-40';

const cycleKey = (cycle: readonly string[]) => cycle.flatMap((_id, offset) => {
    const shifted = [...cycle.slice(offset), ...cycle.slice(0, offset)];
    return [shifted.join('/'), [...shifted].reverse().join('/')];
}).sort()[0]!;

function validFace(points: readonly ModelPoint[]): boolean {
    const [a, b, c, d] = points;
    const ab = [b!.x - a!.x, b!.y - a!.y, b!.z - a!.z];
    const ac = [c!.x - a!.x, c!.y - a!.y, c!.z - a!.z];
    const nx = ab[1]! * ac[2]! - ab[2]! * ac[1]!;
    const ny = ab[2]! * ac[0]! - ab[0]! * ac[2]!;
    const nz = ab[0]! * ac[1]! - ab[1]! * ac[0]!;
    if (Math.hypot(nx, ny, nz) < 1e-8 || (d && Math.abs(nx * (d.x - a!.x) + ny * (d.y - a!.y) + nz * (d.z - a!.z)) >= 1e-8)) return false;
    return points.every((start, index) => {
        const middle = points[(index + 1) % points.length]!, end = points[(index + 2) % points.length]!;
        const ux = middle.x - start.x, uy = middle.y - start.y, uz = middle.z - start.z;
        const vx = end.x - middle.x, vy = end.y - middle.y, vz = end.z - middle.z;
        return (uy * vz - uz * vy) * nx + (uz * vx - ux * vz) * ny + (ux * vy - uy * vx) * nz > 1e-8;
    });
}

export function SpecifiedSolidWorkspace({data, solved}: {data: DimensionedSolidModelProblem; solved: boolean}) {
    const targetPoints = modelPoints(data);
    const targetFaces = modelFaces(data);
    const [editor, setEditor] = useState<VertexEditor>(() => Object.fromEntries(targetPoints.map(point => [point.id,
        solved ? [String(point.x), String(point.y), String(point.z)] : ['', '', '']])));
    const [points, setPoints] = useState<readonly ModelPoint[]>(() => solved ? targetPoints : []);
    const [faces, setFaces] = useState<readonly ModelFace[]>(() => solved ? targetFaces : []);
    const [faceText, setFaceText] = useState('');
    const [turn, setTurn] = useState(0);
    const [message, setMessage] = useState('');
    const complete = points.length === targetPoints.length && faces.length === targetFaces.length
        && targetPoints.every(target => points.some(point => point.id === target.id && point.x === target.x && point.y === target.y && point.z === target.z))
        && targetFaces.every(target => faces.some(face => cycleKey(face.cycle) === cycleKey(target.cycle)));

    function update(id: string, col: number, entry: string) {
        const [x, y, z] = editor[id]!;
        const edited: Coordinates = col === 0 ? [entry, y, z] : col === 1 ? [x, entry, z] : [x, y, entry];
        setEditor({...editor, [id]: edited});
    }

    function plot() {
        const entered = Object.entries(editor).filter(([, coords]) => coords.some(coord => coord.trim() !== ''));
        if (entered.some(([, coords]) => coords.some(coord => coord.trim() === '' || !Number.isFinite(Number(coord)) || Math.abs(Number(coord)) > 60))) {
            setMessage('Enter all three coordinates for each point you want to plot.');
            return;
        }
        const updated = entered.map(([id, [x, y, z]]) => ({id, x: Number(x), y: Number(y), z: Number(z)}));
        const retained = faces.filter(face => {
            const corners = face.cycle.map(id => updated.find(point => point.id === id));
            return corners.every((point): point is ModelPoint => point !== undefined) && validFace(corners);
        });
        setPoints(updated);
        setFaces(retained);
        setMessage(retained.length === faces.length ? '' : 'Faces with missing or nonplanar vertices were removed.');
    }

    function addFace() {
        const cycle = faceText.trim().toUpperCase().split(/[\s,]+/);
        if (cycle.length < 3 || cycle.length > 4 || new Set(cycle).size !== cycle.length) {
            setMessage('Enter three or four different vertex names in order around the face.');
            return;
        }
        const corners = cycle.map(id => points.find(point => point.id === id));
        if (!corners.every((point): point is ModelPoint => point !== undefined) || !validFace(corners)) {
            setMessage('Use plotted points in one plane and list them in order around the face.');
            return;
        }
        const key = cycleKey(cycle);
        if (faces.some(face => cycleKey(face.cycle) === key)) {
            setMessage('That face is already joined.');
            return;
        }
        setFaces([...faces, {id: key, cycle}]);
        setFaceText('');
        setMessage('');
    }

    function reset() {
        setEditor(Object.fromEntries(targetPoints.map(({id}) => [id, ['', '', '']])));
        setPoints([]);
        setFaces([]);
        setFaceText('');
        setTurn(0);
        setMessage('');
    }

    return <section className="rounded-xl border border-slate-300 text-base" aria-label="Interactive three-dimensional construction workspace"
        data-role="specified-solid-digital-workspace">
        <h2 className="rounded-t-xl bg-slate-800 px-3 py-1.5 font-semibold text-white">3D construction workspace</h2>
        <div className="grid gap-3 p-3 sm:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
            <div className="space-y-2">
                <table className="mx-auto border-separate border-spacing-x-1 text-center text-sm" aria-label="Vertex coordinates in centimeters">
                    <thead><tr><th scope="col">Point</th>{axes.map(axis => <th scope="col" key={axis}>{axis}</th>)}</tr></thead>
                    <tbody>{targetPoints.map(point => <tr key={point.id}>
                        <th scope="row">{point.id}</th>
                        {editor[point.id]!.map((value, i) => <td key={axes[i]}><input type="number" step="any"
                            className={field} aria-label={`${point.id} ${axes[i]}`} value={value}
                            onChange={event => update(point.id, i, event.target.value)} /></td>)}
                    </tr>)}</tbody>
                </table>
                <div className="flex flex-wrap justify-center gap-2">
                    <button className={command} type="button" onClick={plot}>Plot vertices</button>
                    <button className={command} type="button" onClick={reset}>Clear workspace</button>
                </div>
            </div>
            <div className="space-y-2">
                <div className={complete && solved
                    ? 'min-h-24 rounded border border-emerald-300 bg-emerald-50'
                    : 'min-h-24 rounded border border-slate-200 bg-slate-50'}>
                    <SpecifiedSolidScene points={points} faces={faces} workspace turn={turn} />
                </div>
                <p className="text-sm" aria-live="polite" data-role="solid-digital-status">
                    {complete ? 'The specified dimensions and faces match.' : `${points.length} vertices plotted · ${faces.length} faces joined`}
                </p>
                <div className="flex flex-wrap gap-1">
                    <input className="min-w-24 flex-1 rounded border border-slate-400 px-1 text-sm" aria-label="Face vertex names"
                        placeholder="Face vertices" value={faceText} onChange={event => setFaceText(event.target.value)} />
                    <button className={command} type="button" onClick={addFace}>Join face</button>
                </div>
                <div className="flex flex-wrap gap-2">
                    <button className={command} type="button" disabled={faces.length === 0} onClick={() => setFaces(faces.slice(0, -1))}>Undo face</button>
                    <button className={command} type="button" disabled={points.length === 0} onClick={() => setTurn(turn + 1)}>Rotate view</button>
                </div>
                {message && <p className="text-sm text-slate-700" role="status">{message}</p>}
            </div>
        </div>
        {faces.length > 0 && <p className="border-t border-slate-200 px-3 py-1.5 text-sm" data-role="entered-solid-faces">
            <strong>Joined faces</strong> {faces.map(face => face.cycle.join('–')).join(' · ')}
        </p>}
    </section>;
}
