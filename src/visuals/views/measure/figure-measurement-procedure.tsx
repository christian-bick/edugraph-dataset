import {useReducer, useState} from 'react';
import type {FigureMeasurementSceneProblem} from '../../../types/figure-measurement-scene.ts';
import {DigitalMeasurementRecord} from './digital-measurement-record.tsx';
import {FigureMeasurementDiagram} from './figure-measurement-diagram.tsx';
import {derivationNames, figureGivens, figureObjectName, type FigureDerivation, type FigureMeasurementAction, type FigureMeasurementWorkspace,
    initialFigureMeasurement, updateFigureMeasurement} from './figure-measurement-workspace.ts';

const toolClass = 'rounded border border-blue-300 bg-white px-2.5 py-1.5 text-sm font-semibold text-blue-900 hover:bg-blue-50';

export function FigureMeasurementProcedure({data, solution}: {data: FigureMeasurementSceneProblem; solution: boolean}) {
    const [state, dispatch] = useReducer((current: FigureMeasurementWorkspace, action: FigureMeasurementAction) =>
        updateFigureMeasurement(data, current, action), solution, solved => initialFigureMeasurement(data, solved));
    const [work, setWork] = useState('');
    const [value, setValue] = useState('');
    const object = figureObjectName(data);

    return <main className="w-[790px] max-w-full space-y-3 rounded-xl bg-white p-5 text-slate-900">
        <h1 className="text-center text-xl font-bold">Check {object.replace(/^./, char => char.toLowerCase())} with a geometry tool</h1>
        {!solution && <p className="text-center">
            Construct the requested object. Record a calculation from the givens, then check it with a tool measurement to two decimal places.
        </p>}
        <div className="space-y-3 rounded-xl border border-blue-200 bg-slate-50 p-3">
            <div className="rounded-lg bg-white p-3 text-sm">
                <h2 className="font-semibold">Given information</h2>
                <ul className="mt-1 flex flex-wrap gap-x-5 gap-y-1">
                    {figureGivens(data).map(given => <li key={given}>{given}</li>)}
                </ul>
            </div>
            <FigureMeasurementDiagram data={data} state={state} onPoint={solution ? undefined : point => dispatch({kind: 'point', point})} />
            {!solution && <>
                <div className="flex flex-wrap justify-center gap-2" role="group" aria-label="Figure construction tools">
                    <button className={toolClass} type="button" onClick={() => dispatch({kind: 'construct', tool: 'length'})}>Draw segment</button>
                    <button className={toolClass} type="button" onClick={() => dispatch({kind: 'construct', tool: 'angle'})}>Construct angle</button>
                </div>
                <form className="space-y-2 rounded-lg border border-slate-200 bg-white p-3" onSubmit={event => {
                    event.preventDefault();
                    dispatch({kind: 'record', input: value, work});
                }}>
                    <label className="block text-sm font-semibold">Calculation method
                        <select className="ml-2 rounded border border-slate-300 p-1" value={state.method ?? ''}
                            onChange={event => {
                                if (event.target.value) dispatch({kind: 'method', method: event.target.value as FigureDerivation});
                            }}>
                            <option value="" disabled>Choose a method</option>
                            {Object.entries(derivationNames).map(([method, name]) => <option key={method} value={method}>{name}</option>)}
                        </select>
                    </label>
                    <div className="flex flex-wrap items-end gap-3">
                        <label className="flex min-w-[190px] flex-1 flex-col gap-1 text-sm font-semibold">Your calculation
                            <input className="w-full rounded border border-slate-300 p-1" value={work} onChange={event => setWork(event.target.value)} />
                        </label>
                        <label className="flex flex-col gap-1 text-sm font-semibold">
                            {data.goal.kind === 'length' ? 'Calculated length in cm' : 'Calculated angle in degrees'}
                            <input className="w-36 rounded border border-slate-300 p-1" type="number" step="any" value={value}
                                onChange={event => setValue(event.target.value)} />
                        </label>
                        <button className={toolClass} type="submit">Record calculation</button>
                    </div>
                </form>
                <div className="flex flex-wrap justify-center gap-2" role="group" aria-label="Figure measurement tools">
                    <button className={toolClass} type="button" onClick={() => dispatch({kind: 'measure', tool: 'length'})}>Measure length</button>
                    <button className={toolClass} type="button" onClick={() => dispatch({kind: 'measure', tool: 'angle'})}>Measure angle</button>
                    <button className={toolClass} type="button" onClick={() => {
                        setWork('');
                        setValue('');
                        dispatch({kind: 'reset'});
                    }}>Reset</button>
                </div>
                <p className="min-h-5 text-sm font-medium" role="status">{state.feedback ||
                    (state.points.length ? `Selected points ${state.points.join(' → ')}` : 'Select the plotted points to start.')}</p>
            </>}
            <div className={solution ? '[&_tbody_tr:last-child_td:last-child]:bg-emerald-100 [&_tbody_tr:last-child_td:last-child]:font-bold [&_tbody_tr:last-child_td:last-child]:text-emerald-950' : undefined}>
                <DigitalMeasurementRecord rows={state.record} />
            </div>
        </div>
    </main>;
}
