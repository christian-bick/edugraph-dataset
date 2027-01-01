import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isFigureMeasurementSceneProblem} from '../../../../types/problem-guards/figure-measurement-scene.ts';
import {isPlaneMeasurementSceneProblem} from '../../../../types/problem-guards/plane-measurement-scene.ts';
import {isSolidMeasurementSceneProblem} from '../../../../types/problem-guards/solid-measurement-scene.ts';
import type {PlaneMeasurementSceneProblem} from '../../../../types/problems.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {DigitalMeasurementRecord} from '../digital-measurement-record.tsx';
import {FigureMeasurementProcedure} from '../figure-measurement-procedure.tsx';
import {PlaneMeasurementDiagram} from '../plane-measurement-diagram.tsx';
import {initialPlaneMeasurement, measurementName} from '../plane-measurement-workspace.ts';
import {SolidMeasurementProcedure} from '../solid-measurement-procedure.tsx';
import {MeasureDigitalProcedureViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'measure-digital-procedure';

function PlaneWorkspace({data, solution}: {data: PlaneMeasurementSceneProblem; solution: boolean}) {
    const state = initialPlaneMeasurement(data, solution);
    const boundary = measurementName(data, 'boundary');
    return <div className="space-y-3 rounded-xl border border-blue-200 bg-slate-50 p-3">
        <div className="mx-auto max-w-[500px] space-y-2">
            <p className="text-sm font-medium text-slate-700">Each grid square has side 1 cm.</p>
            <PlaneMeasurementDiagram geometry={data.geometry} state={state} />
        </div>
        {solution ? <WorkedAnswer>
            <DigitalMeasurementRecord rows={state.record} />
            <p className="text-sm font-semibold" data-role="measurement-distinction">
                Area measures the filled region in square centimetres. The {boundary} measures the boundary in centimetres.
            </p>
        </WorkedAnswer> : <section className="space-y-1 rounded-lg border border-blue-200 bg-white p-3 text-sm text-blue-900">
            <h2 className="font-semibold">Geometry tool commands</h2>
            <p>Construct polygon · Construct circle · Select interior · Select boundary</p>
            <p>Measure dimensions · Measure area · Measure {boundary}</p>
        </section>}
    </div>;
}

export function MeasureDigitalProcedureCore({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const {problem: {data}, isSolutionView} = payload;
    if (isFigureMeasurementSceneProblem(data)) {
        return <FigureMeasurementProcedure data={data} solution={isSolutionView} />;
    }
    if (isSolidMeasurementSceneProblem(data)) {
        return <SolidMeasurementProcedure data={data} solution={isSolutionView} />;
    }
    if (!isPlaneMeasurementSceneProblem(data)) {
        throw new ViewValidationError(VIEW_ID, 'Expected one exact constructible plane figure or solid, or a derived figure measurement.');
    }

    return <main className="w-[790px] max-w-full space-y-3 rounded-xl bg-white p-5 text-slate-900">
        <h1 className="text-center text-xl font-bold">Measure the {measurementName(data, data.goal)} of the {data.geometry.figure}</h1>
        {!isSolutionView && <p className="text-center">
            Use a digital geometry tool to build the figure from its plotted points. Choose the object and measure it.
            Record your commands, dimensions, calculation and units.
        </p>}
        <PlaneWorkspace data={data} solution={isSolutionView} />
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
