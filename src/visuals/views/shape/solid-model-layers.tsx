import {useState} from 'react';
import type {UnitCubeCell} from '../../../types/problems.ts';
import type {SolidModelPartsProblem} from '../../../types/solid-model-parts.ts';

type FilledParts = Extract<SolidModelPartsProblem, {construction: 'filled'}>;
const cellId = ({layer, row, column}: UnitCubeCell) => `${layer}/${row}/${column}`;

export function SolidModelLayers({data, digital, solved}: {data: FilledParts; digital: boolean; solved: boolean}) {
    const [placed, setPlaced] = useState<ReadonlySet<string>>(() => new Set(solved && digital ? data.occupiedCells.map(cellId) : []));
    const {columns, layers} = data.bounds;
    const editable = digital;
    const toggle = (id: string) => setPlaced(previous => {
        const next = new Set(previous);
        if (next.has(id)) next.delete(id);
        else next.add(id);
        return next;
    });

    return (
        <div className={`rounded-xl p-4 ${solved ? 'border border-emerald-200 bg-emerald-50' : 'bg-slate-50'}`}
            data-role={digital ? 'virtual-cube-workspace' : 'physical-cube-layers'}>
            <div className="flex items-center justify-between gap-3">
                <h2 className="font-bold">{digital ? 'Virtual cube workspace' : 'Layers of unit cubes'}</h2>
                {editable && <button type="button" className="rounded border border-indigo-300 px-2 py-1 text-sm text-indigo-800 disabled:opacity-40"
                    onClick={() => setPlaced(new Set())} disabled={placed.size === 0}>Clear cubes</button>}
            </div>
            {editable && <p className="mt-1 text-sm text-slate-600">Click a cell to place a cube. Click it again to remove the cube.</p>}
            <div className="mt-3 flex flex-wrap gap-3">
                {Array.from({length: layers}, (_, layer) => (
                    <div key={layer} className="rounded-lg border border-slate-300 bg-white p-2" data-role="cube-layer" data-layer={layer}>
                        <div className="mb-1 text-center text-sm font-semibold">Layer {layer + 1}</div>
                        <div className="grid gap-1" style={{gridTemplateColumns: `repeat(${columns}, 24px)`}}>
                            {data.occupiedCells.filter(cell => cell.layer === layer).map(cell => {
                                const id = cellId(cell);
                                const filled = solved && !digital || placed.has(id);
                                const className = `h-6 w-6 rounded-sm border ${filled
                                    ? solved ? 'border-emerald-700 bg-emerald-400' : 'border-indigo-500 bg-indigo-400 shadow-[inset_0_-3px_0_#6366f1]'
                                    : 'border-slate-300 bg-white'}`;
                                return editable
                                    ? <button key={id} type="button" className={className} data-role="virtual-cube-cell" data-cell={id}
                                        data-filled={filled || undefined}
                                        aria-label={`Layer ${layer + 1}, row ${cell.row + 1}, column ${cell.column + 1}`}
                                        aria-pressed={filled} onClick={() => toggle(id)} />
                                    : <span key={id} className={className} data-role="cube-cell" data-cell={id} data-filled={filled || undefined} />;
                            })}
                        </div>
                    </div>
                ))}
            </div>
            {editable && (
                <p className="mt-3 text-sm text-slate-700" aria-live="polite">
                    {placed.size === data.occupiedCells.length ? 'Every layer is full.' : `${placed.size} cubes placed`}
                </p>
            )}
        </div>
    );
}
