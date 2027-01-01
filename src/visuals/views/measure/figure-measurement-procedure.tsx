import type {FigureMeasurementSceneProblem} from '../../../types/figure-measurement-scene.ts';
import {DigitalMeasurementRecord} from './digital-measurement-record.tsx';
import {FigureMeasurementDiagram} from './figure-measurement-diagram.tsx';
import {figureGivens, figureObjectName, initialFigureMeasurement} from './figure-measurement-workspace.ts';

export function FigureMeasurementProcedure({data, solution}: {data: FigureMeasurementSceneProblem; solution: boolean}) {
    const state = initialFigureMeasurement(data, solution);
    const object = figureObjectName(data);

    return <main className="w-[790px] max-w-full space-y-3 rounded-xl bg-white p-5 text-slate-900">
        <h1 className="text-center text-xl font-bold">Check {object.replace(/^./, char => char.toLowerCase())} with a geometry tool</h1>
        {!solution && <p className="text-center">
            Use a digital geometry tool to construct the requested object. Record a calculation from the givens,
            then check it with a tool measurement to two decimal places.
        </p>}
        <div className="space-y-3 rounded-xl border border-blue-200 bg-slate-50 p-3">
            <div className="rounded-lg bg-white p-3 text-sm">
                <h2 className="font-semibold">Given information</h2>
                <ul className="mt-1 flex flex-wrap gap-x-5 gap-y-1">
                    {figureGivens(data).map(given => <li key={given}>{given}</li>)}
                </ul>
            </div>
            <FigureMeasurementDiagram data={data} state={state} />
            {solution ? <div className="[&_tbody_tr:last-child_td:last-child]:bg-emerald-100 [&_tbody_tr:last-child_td:last-child]:font-bold [&_tbody_tr:last-child_td:last-child]:text-emerald-950">
                <DigitalMeasurementRecord rows={state.record} />
            </div> : <section className="space-y-2 rounded-lg border border-blue-200 bg-white p-3 text-sm">
                <h2 className="font-semibold">Geometry tool commands</h2>
                <p className="text-blue-900">Draw segment · Construct angle · Measure length · Measure angle</p>
                <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-2">
                    <dt className="font-semibold">Calculation</dt><dd className="border-b border-slate-400" />
                    <dt className="font-semibold">Tool reading</dt><dd className="border-b border-slate-400" />
                </dl>
            </section>}
        </div>
    </main>;
}
