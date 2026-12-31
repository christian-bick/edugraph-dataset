import type {SolidModelPartsProblem} from '../../../types/solid-model-parts.ts';
import {CompletedSolidFrame, ShellParts, SolidModelBox, SolidModelSticks} from './solid-model-diagrams.tsx';
import {SolidModelLayers} from './solid-model-layers.tsx';

export type SolidModelMedium = 'shell' | 'frame' | 'physical-cubes' | 'virtual-cubes';

interface SolidModelViewProps {
    data: SolidModelPartsProblem;
    medium: SolidModelMedium;
    isSolutionView: boolean;
    seed: number;
}

const guidance = {
    shell: 'Fold the supplied faces on the dashed lines. Show which marked edges meet when the box closes.',
    frame: 'Join the supplied sticks at the corner connectors. Make all the edges of the box.',
    filled: 'Place unit cubes in every layer, including the positions hidden inside the finished cube.'
} as const;

export function SolidModelView({data, medium, isSolutionView, seed}: SolidModelViewProps) {
    const {bounds} = data;
    const filled = data.construction === 'filled';
    const construction = filled ? 'filled' : medium === 'shell' ? 'shell' : 'frame';
    const virtual = medium === 'virtual-cubes';
    return (
        <main className="w-[752px] max-w-full rounded-2xl bg-white p-7 font-sans text-slate-800">
            <h1 className="text-xl font-bold">Build the solid shown using the supplied pieces.</h1>
            <p className="mt-2 leading-relaxed">{guidance[construction]}</p>
            <div className="mt-4 grid grid-cols-[minmax(0,1fr)_minmax(0,1.9fr)] items-start gap-4">
                <div className={`rounded-xl border p-3 text-center ${isSolutionView ? 'border-emerald-200 bg-emerald-50' : 'border-slate-200'}`}>
                    <h2 className="font-bold">{isSolutionView ? 'Completed model' : 'Target solid'}</h2>
                    {isSolutionView && construction === 'frame' && !filled
                        ? <CompletedSolidFrame data={data.polyhedron} bounds={bounds} />
                        : <SolidModelBox bounds={bounds} filled={isSolutionView && filled} completed={isSolutionView} />}
                    <p className="mt-2 text-sm leading-snug text-slate-700">
                        {filled
                            ? `${bounds.columns} unit cubes along each edge`
                            : `${bounds.columns} cm by ${bounds.rows} cm by ${bounds.layers} cm`}
                    </p>
                </div>
                {construction === 'shell' && !filled && <ShellParts data={data.polyhedron} solved={isSolutionView} />}
                {construction === 'frame' && !filled && <div>
                    <SolidModelSticks data={data.polyhedron} bounds={bounds} />
                    {isSolutionView && <p className="mt-3 rounded-lg bg-emerald-50 p-3 text-emerald-900">
                        Three sticks meet at each of the eight corner joints. Every edge of the box is present.
                    </p>}
                </div>}
                {filled && <div>
                    {!virtual && (
                        <figure className="mb-2 flex items-center gap-2">
                            <SolidModelBox bounds={{columns: 1, rows: 1, layers: 1}} piece />
                            <figcaption className="text-sm font-semibold">Use identical physical unit cubes.</figcaption>
                        </figure>
                    )}
                    <SolidModelLayers key={`${seed}-${medium}-${bounds.columns}-${isSolutionView}`} data={data} digital={virtual} solved={isSolutionView} />
                </div>}
            </div>
        </main>
    );
}
