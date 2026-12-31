import {useReducer} from 'react';
import type {SolidMeasurementSceneProblem} from '../../../types/solid-measurement-scene.ts';
import {DigitalMeasurementRecord} from './digital-measurement-record.tsx';
import {SolidMeasurementDiagram} from './solid-measurement-diagram.tsx';
import {constructionTools, initialSolidMeasurement, solidMeasureName, type SolidMeasurementAction,
    type SolidMeasurementWorkspace, solidReferenceLabels, updateSolidMeasurement} from './solid-measurement-workspace.ts';

const solidNames = {'rectangular-prism': 'rectangular prism', 'square-pyramid': 'square pyramid',
    cylinder: 'cylinder', cone: 'cone', sphere: 'sphere'} as const;
const toolClass = 'rounded border border-blue-300 bg-white px-2.5 py-1.5 text-sm font-semibold text-blue-900 hover:bg-blue-50';

export function SolidMeasurementProcedure({data, solution}: {data: SolidMeasurementSceneProblem; solution: boolean}) {
    const [state, dispatch] = useReducer((current: SolidMeasurementWorkspace, action: SolidMeasurementAction) =>
        updateSolidMeasurement(data, current, action), solution, solved => initialSolidMeasurement(data, solved));
    const figure = solidNames[data.geometry.figure];
    const measuringTools: readonly {name: string; action: SolidMeasurementAction}[] = [
        {name: 'Select outer surface', action: {kind: 'select', object: 'surface'}},
        {name: 'Select enclosed interior', action: {kind: 'select', object: 'interior'}},
        {name: 'Measure dimensions', action: {kind: 'dimensions'}},
        {name: 'Measure surface area', action: {kind: 'measure', object: 'surface'}},
        {name: 'Measure volume', action: {kind: 'measure', object: 'interior'}},
        {name: 'Reset', action: {kind: 'reset'}}
    ];

    return <main className="w-[790px] max-w-full space-y-3 rounded-xl bg-white p-5 text-slate-900">
        <h1 className="text-center text-xl font-bold">Measure the {solidMeasureName(data.goal)} of the {figure}</h1>
        {!solution && <p className="text-center">
            Build the solid from the marked references. Choose the object and tools to measure it. Record the dimensions, calculation and units.
        </p>}
        <div className="space-y-3 rounded-xl border border-blue-200 bg-slate-50 p-3">
            <SolidMeasurementDiagram geometry={data.geometry} state={state}
                onReference={solution ? undefined : reference => dispatch({kind: 'reference', reference})} />
            {!solution && <>
                <div className="flex flex-wrap justify-center gap-2" role="group" aria-label="Solid construction tools">
                    {Object.entries(constructionTools).map(([figure, label]) =>
                        <button key={figure} type="button" className={toolClass}
                            onClick={() => dispatch({kind: 'construct', figure: figure as keyof typeof constructionTools})}>{label}</button>)}
                </div>
                <div className="flex flex-wrap justify-center gap-2" role="group" aria-label="Solid measurement tools">
                    {measuringTools.map(({name, action}) => <button key={name} type="button" onClick={() => dispatch(action)}
                        className={toolClass}>{name}</button>)}
                </div>
                <p className="min-h-5 text-sm font-medium" role="status">{state.feedback ||
                    (state.references.length ? `Selected references ${state.references.map(ref => solidReferenceLabels[ref]).join(' → ')}`
                        : 'Select the marked references to start.')}</p>
            </>}
            <DigitalMeasurementRecord rows={state.record} />
            {solution && <p className="rounded-lg bg-blue-50 p-3 text-sm font-semibold" data-role="solid-measurement-distinction">
                Surface area covers all of the outside in square centimetres. Volume measures the enclosed space in cubic centimetres.
            </p>}
        </div>
    </main>;
}
