import type {DimensionedSolidModelProblem} from '../../../types/dimensioned-solid-model.ts';
import {modelFaces, modelPoints, SpecifiedSolidScene} from './specified-solid-figures.tsx';

const axes = ['x', 'y', 'z'] as const;

export function SpecifiedSolidWorkspace({data, solved}: {data: DimensionedSolidModelProblem; solved: boolean}) {
    const targetPoints = modelPoints(data);
    const points = solved ? targetPoints : [];
    const faces = solved ? modelFaces(data) : [];

    return <section className="rounded-xl border border-slate-300 text-base" aria-label="Three-dimensional construction workspace"
        data-role="specified-solid-digital-workspace">
        <h2 className="rounded-t-xl bg-slate-800 px-3 py-1.5 font-semibold text-white">3D construction workspace</h2>
        <div className="grid gap-3 p-3 sm:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
            <table className="mx-auto border-separate border-spacing-1 text-center text-sm" aria-label="Vertex coordinates in centimeters">
                <thead><tr><th scope="col">Point</th>{axes.map(axis => <th scope="col" key={axis}>{axis}</th>)}</tr></thead>
                <tbody>{targetPoints.map(point => <tr key={point.id}>
                    <th scope="row">{point.id}</th>
                    {axes.map(axis => <td key={axis} className="h-6 w-14 rounded border border-slate-400 bg-white px-1 text-center"
                        data-role="vertex-coordinate">{solved ? point[axis] : ''}</td>)}
                </tr>)}</tbody>
            </table>
            <div className="space-y-2">
                <div className={solved
                    ? 'min-h-24 rounded border border-emerald-300 bg-emerald-50'
                    : 'min-h-24 rounded border border-slate-200 bg-slate-50'}>
                    <SpecifiedSolidScene points={points} faces={faces} workspace turn={0} />
                </div>
                <p className="text-sm" data-role="solid-digital-status">
                    {solved ? 'The specified dimensions and faces match.' : 'Record the coordinates, then list each face’s vertices in order.'}
                </p>
            </div>
        </div>
        {solved && <p className="border-t border-slate-200 px-3 py-1.5 text-sm" data-role="entered-solid-faces">
            <strong>Joined faces</strong> {faces.map(face => face.cycle.join('–')).join(' · ')}
        </p>}
    </section>;
}
