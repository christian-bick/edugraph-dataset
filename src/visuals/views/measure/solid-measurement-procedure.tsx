import type {SolidMeasurementSceneProblem} from '../../../types/solid-measurement-scene.ts';
import {WorkedAnswer} from '../quantitative-display.tsx';
import {DigitalMeasurementRecord} from './digital-measurement-record.tsx';
import {SolidMeasurementDiagram} from './solid-measurement-diagram.tsx';
import {constructionTools, initialSolidMeasurement, solidMeasureName} from './solid-measurement-workspace.ts';

const solidNames = {'rectangular-prism': 'rectangular prism', 'square-pyramid': 'square pyramid',
    cylinder: 'cylinder', cone: 'cone', sphere: 'sphere'} as const;
export function SolidMeasurementProcedure({data, solution}: {data: SolidMeasurementSceneProblem; solution: boolean}) {
    const state = initialSolidMeasurement(data, solution);
    const figure = solidNames[data.geometry.figure];

    return <main className="w-[790px] max-w-full space-y-3 rounded-xl bg-white p-5 text-slate-900">
        <h1 className="text-center text-xl font-bold">Measure the {solidMeasureName(data.goal)} of the {figure}</h1>
        {!solution && <p className="text-center">
            Use a digital geometry tool to build the solid from the marked references. Choose the object and measure it.
            Record your commands, dimensions, calculation and units.
        </p>}
        <div className="space-y-3 rounded-xl border border-blue-200 bg-slate-50 p-3">
            <SolidMeasurementDiagram geometry={data.geometry} state={state} />
            {solution ? <WorkedAnswer>
                <DigitalMeasurementRecord rows={state.record} />
                <p className="text-sm font-semibold" data-role="solid-measurement-distinction">
                    Surface area covers all of the outside in square centimetres. Volume measures the enclosed space in cubic centimetres.
                </p>
            </WorkedAnswer> : <section className="space-y-1 rounded-lg border border-blue-200 bg-white p-3 text-sm text-blue-900">
                <h2 className="font-semibold">Solid geometry tool commands</h2>
                <p>{Object.values(constructionTools).join(' · ')}</p>
                <p>Select outer surface · Select enclosed interior · Measure dimensions · Measure surface area · Measure volume</p>
            </section>}
        </div>
    </main>;
}
