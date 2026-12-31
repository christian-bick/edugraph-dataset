import type {MeasurementRecordRow} from './digital-measurement-types.ts';

export function DigitalMeasurementRecord({rows}: {rows: readonly MeasurementRecordRow[]}) {
    return <section className="space-y-2" aria-labelledby="measurement-record-title">
        <h2 id="measurement-record-title" className="font-semibold">Measurement record</h2>
        {rows.length ? <div className="overflow-x-auto rounded-lg border border-slate-200">
            <table className="w-full text-left text-sm" data-role="measurement-record">
                <thead className="bg-slate-100"><tr>
                    <th scope="col" className="px-3 py-2">Step</th>
                    <th scope="col" className="px-3 py-2">Command</th>
                    <th scope="col" className="px-3 py-2">Selected objects</th>
                    <th scope="col" className="px-3 py-2">Result</th>
                </tr></thead>
                <tbody>{rows.map(({command, objects, output}, index) => <tr key={index} className="border-t border-slate-200"
                    data-role="measurement-step">
                    <td className="px-3 py-2 tabular-nums">{index + 1}</td>
                    <th scope="row" className="px-3 py-2 font-semibold">{command}</th>
                    <td className="px-3 py-2">{objects}</td>
                    <td className="px-3 py-2">{output}</td>
                </tr>)}</tbody>
            </table>
        </div> : <p className="rounded-lg border border-dashed border-slate-300 p-3 text-sm">Your construction and measurements will appear here.</p>}
    </section>;
}
