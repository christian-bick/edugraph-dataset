import type {UnitCubeCell} from '../../../types/problems.ts';
import type {SolidModelPartsProblem} from '../../../types/solid-model-parts.ts';

type FilledParts = Extract<SolidModelPartsProblem, {construction: 'filled'}>;
const cellId = ({layer, row, column}: UnitCubeCell) => `${layer}/${row}/${column}`;

export function SolidModelLayers({data, digital, solved}: {data: FilledParts; digital: boolean; solved: boolean}) {
    const {columns, layers} = data.bounds;

    return (
        <div className={`rounded-xl p-4 ${solved ? 'border border-emerald-200 bg-emerald-50' : 'bg-slate-50'}`}
            data-role={digital ? 'virtual-cube-workspace' : 'physical-cube-layers'}>
            <h2 className="font-bold">{digital ? 'Virtual cube workspace' : 'Layers of unit cubes'}</h2>
            <div className="mt-3 flex flex-wrap gap-3">
                {Array.from({length: layers}, (_, layer) => (
                    <div key={layer} className="rounded-lg border border-slate-300 bg-white p-2" data-role="cube-layer" data-layer={layer}>
                        <div className="mb-1 text-center text-sm font-semibold">Layer {layer + 1}</div>
                        <div className="grid gap-1" style={{gridTemplateColumns: `repeat(${columns}, 24px)`}}>
                            {data.occupiedCells.filter(cell => cell.layer === layer).map(cell => {
                                const id = cellId(cell);
                                const className = `h-6 w-6 rounded-sm border ${solved ? 'border-emerald-700 bg-emerald-400' : 'border-slate-300 bg-white'}`;
                                return <span key={id} className={className} data-role={digital ? 'virtual-cube-cell' : 'cube-cell'}
                                    data-cell={id} data-filled={solved || undefined} />;
                            })}
                        </div>
                    </div>
                ))}
            </div>
            {digital && solved && <p className="mt-3 text-sm text-emerald-950">Every layer is full.</p>}
        </div>
    );
}
