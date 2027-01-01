import {useReducer} from 'react';
import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isFigureMeasurementSceneProblem} from '../../../../types/problem-guards/figure-measurement-scene.ts';
import {isPlaneMeasurementSceneProblem} from '../../../../types/problem-guards/plane-measurement-scene.ts';
import {isSolidMeasurementSceneProblem} from '../../../../types/problem-guards/solid-measurement-scene.ts';
import type {PlaneMeasurementSceneProblem} from '../../../../types/problems.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {DigitalMeasurementRecord} from '../digital-measurement-record.tsx';
import {FigureMeasurementProcedure} from '../figure-measurement-procedure.tsx';
import {PlaneMeasurementDiagram} from '../plane-measurement-diagram.tsx';
import {initialPlaneMeasurement, measurementName, type PlaneMeasurementAction, type PlaneMeasurementWorkspace,
    updatePlaneMeasurement} from '../plane-measurement-workspace.ts';
import {SolidMeasurementProcedure} from '../solid-measurement-procedure.tsx';
import {MeasureDigitalProcedureViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'measure-digital-procedure';

function PlaneWorkspace({data, solution}: {data: PlaneMeasurementSceneProblem; solution: boolean}) {
    const [state, dispatch] = useReducer((current: PlaneMeasurementWorkspace, action: PlaneMeasurementAction) =>
        updatePlaneMeasurement(data, current, action), solution, solved => initialPlaneMeasurement(data, solved));
    const boundary = measurementName(data, 'boundary');
    const tools: readonly {name: string; action: PlaneMeasurementAction}[] = [
        {name: 'Construct polygon', action: {kind: 'construct', tool: 'polygon'}},
        {name: 'Construct circle', action: {kind: 'construct', tool: 'circle'}},
        {name: 'Select interior', action: {kind: 'select', object: 'region'}},
        {name: 'Select boundary', action: {kind: 'select', object: 'boundary'}},
        {name: 'Measure dimensions', action: {kind: 'dimensions'}},
        {name: 'Measure area', action: {kind: 'measure', object: 'region'}},
        {name: `Measure ${boundary}`, action: {kind: 'measure', object: 'boundary'}},
        {name: 'Reset', action: {kind: 'reset'}}
    ];

    return <div className="space-y-3 rounded-xl border border-blue-200 bg-slate-50 p-3">
        <div className="mx-auto max-w-[500px] space-y-2">
            <p className="text-sm font-medium text-slate-700">Each grid square has side 1 cm.</p>
            <PlaneMeasurementDiagram geometry={data.geometry} state={state}
                onPoint={solution ? undefined : point => dispatch({kind: 'point', point})} />
        </div>
        {!solution && <>
            <div className="flex flex-wrap justify-center gap-2" role="group" aria-label="Geometry tools">
                {tools.map(({name, action}) => <button key={name} type="button" onClick={() => dispatch(action)}
                    className="rounded border border-blue-300 bg-white px-2.5 py-1.5 text-sm font-semibold text-blue-900 hover:bg-blue-50">
                    {name}
                </button>)}
            </div>
            <p className="min-h-5 text-sm font-medium" role="status">{state.feedback ||
                (state.points.length > 0 ? `Selected points ${state.points.join(' → ')}` : 'Select the plotted points to start.')}</p>
        </>}
        <DigitalMeasurementRecord rows={state.record} />
        {solution && <p className="rounded-lg bg-blue-50 p-3 text-sm font-semibold" data-role="measurement-distinction">
            Area measures the filled region in square centimetres. The {boundary} measures the boundary in centimetres.
        </p>}
    </div>;
}

export function MeasureDigitalProcedureCore({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const {problem: {data}, seed, isSolutionView} = payload;
    if (isFigureMeasurementSceneProblem(data)) {
        return <FigureMeasurementProcedure key={`${seed}/${data.method}/${data.goal.kind}/${isSolutionView}`}
            data={data} solution={isSolutionView} />;
    }
    if (isSolidMeasurementSceneProblem(data)) {
        return <SolidMeasurementProcedure key={`${seed}/${data.geometry.figure}/${data.goal}/${isSolutionView}`}
            data={data} solution={isSolutionView} />;
    }
    if (!isPlaneMeasurementSceneProblem(data)) {
        throw new ViewValidationError(VIEW_ID, 'Expected one exact constructible plane figure or solid, or a derived figure measurement.');
    }

    return <main className="w-[790px] max-w-full space-y-3 rounded-xl bg-white p-5 text-slate-900">
        <h1 className="text-center text-xl font-bold">Measure the {measurementName(data, data.goal)} of the {data.geometry.figure}</h1>
        {!isSolutionView && <p className="text-center">
            Build the figure from its plotted points. Choose the object and tools to measure it. Record the dimensions, calculation and units.
        </p>}
        <PlaneWorkspace key={`${seed}/${data.geometry.figure}/${data.goal}/${isSolutionView}`} data={data} solution={isSolutionView} />
    </main>;
}

const MeasureDigitalProcedure = withConfig(MeasureDigitalProcedureViewSchema, MeasureDigitalProcedureCore);
let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<MeasureDigitalProcedure payload={payload} />);
    };
}
