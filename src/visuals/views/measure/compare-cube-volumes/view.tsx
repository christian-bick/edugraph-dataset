import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isDenseArray, isRecord} from '../../../../types/problem-guards/values.ts';
import type {UnitCubeVolumeProblem} from '../../../../types/problems.ts';
import {unitCubeVolumeRelation} from '../../../../types/unit-cube-volume-pairs.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {isValidUnitCubeVolume} from '../volume-unit-cube-helpers.ts';
import {AssembledPrism, ExplodedLayers} from '../volume-unit-cube-view.tsx';
import {type CompareCubeVolumesViewConfig, CompareCubeVolumesViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'compare-cube-volumes';
const symbols = {equal: '=', less: '<', greater: '>'} as const;
const comparisons = {
    equal: 'The two solids have the same volume.',
    less: 'Solid B has the greater volume.',
    greater: 'Solid A has the greater volume.'
} as const;

function Solid({name, packing, completed}: {name: string; packing: UnitCubeVolumeProblem; completed: boolean}) {
    return (
        <section className="min-w-0 rounded-xl border border-slate-200 bg-slate-50 p-3 text-center" data-role="cube-solid">
            <h2 className="text-lg font-bold">{name}</h2>
            <AssembledPrism bounds={packing.bounds} compact />
            <p className="mb-1 text-sm font-semibold text-slate-700">Separated layers</p>
            <ExplodedLayers data={packing} isSolutionView={completed} countingTrace={completed ? packing.countingTrace : undefined} />
        </section>
    );
}

export function CompareCubeVolumesCore({payload}: {config: CompareCubeVolumesViewConfig; payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const {problem: {data}, isSolutionView} = payload;
    validateProblemData(VIEW_ID, data, ['kind', 'packings', 'relation']);
    if (data.kind !== 'unit-cube-volume-pair' || !isDenseArray(data.packings) || data.packings.length !== 2
        || !data.packings.every(packing => isRecord(packing) && isValidUnitCubeVolume(packing))) {
        throw new ViewValidationError(VIEW_ID, 'Expected two complete unit-cube packings.');
    }
    const [left, right] = data.packings;
    if (left.unitId !== 'generic' || right.unitId !== left.unitId
        || unitCubeVolumeRelation(left.cubeCount, right.cubeCount) !== data.relation) {
        throw new ViewValidationError(VIEW_ID, 'Expected a correct comparison using the same volume unit.');
    }
    return (
        <main className="w-[1040px] max-w-full rounded-xl bg-white p-5 font-sans text-slate-900">
            <p className="text-center text-lg font-semibold">Count the unit cubes in the separated layers of each solid and compare their volumes.</p>
            <p className="mt-1 text-center text-sm text-slate-700">Each small cube has a volume of one cubic unit.</p>
            <div className="mt-3 grid grid-cols-2 gap-3">
                <Solid name="Solid A" packing={left} completed={isSolutionView} />
                <Solid name="Solid B" packing={right} completed={isSolutionView} />
            </div>
            {isSolutionView && (
                <div className="mt-3 rounded-xl border border-emerald-500 bg-emerald-50 p-3 text-center text-emerald-950" data-role="volume-comparison">
                    <p className="text-xl font-bold tabular-nums">{`${left.cubeCount} cubic units ${symbols[data.relation]} ${right.cubeCount} cubic units`}</p>
                    <p className="mt-1">{comparisons[data.relation]}</p>
                </div>
            )}
        </main>
    );
}

export const CompareCubeVolumes = withConfig(CompareCubeVolumesViewSchema, CompareCubeVolumesCore);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        root ??= createRoot(container);
        root.render(<CompareCubeVolumes payload={payload} />);
    };
}
