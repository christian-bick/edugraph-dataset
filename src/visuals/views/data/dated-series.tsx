import type {DatedObservationsProblem} from '../../../types/dated-observations.ts';
import {isDatedObservations} from '../../../types/problem-guards/dated-observations.ts';
import {ViewValidationError} from '../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../quantitative-display.tsx';

const measures = {
    temperature: ['Temperature at noon', '°C'],
    'water-depth': ['Water depth in a rain gauge', 'cm'],
    distance: ['Distance cycled each day', 'km']
} as const;
const g = {left: 52, right: 426, top: 21, bottom: 177};
const xAt = (index: number) => g.left + 20 + index * ((g.right - g.left - 37) / 5);
const yAt = (value: number) => g.bottom - value * ((g.bottom - g.top) / 30);

function SeriesPlot({data, complete, highlight}: {data: DatedObservationsProblem; complete: boolean; highlight: boolean}) {
    const [measure, unit] = measures[data.measure];
    return <svg viewBox="0 0 442 226" className="block h-auto w-full max-w-[500px] rounded-md border border-slate-300 bg-white"
        role="img" aria-label={complete ? 'Completed dated observations plot' : 'Blank dated observations plot'}>
        {Array.from({length: 31}, (_, value) => {
            const y = yAt(value), tick = value % 5 === 0;
            return <g key={value}>
                <line x1={g.left} y1={y} x2={g.right} y2={y} stroke={tick ? '#cbd5e1' : '#f1f5f9'} />
                {tick && <text x={g.left - 7} y={y + 4} fontSize="11" textAnchor="end" fill="#334155">{value}</text>}
            </g>;
        })}
        <path d={`M${g.left} ${g.top}V${g.bottom}H${g.right}`} stroke="#334155" strokeWidth="1.7" fill="none" />
        <text transform="translate(15 101) rotate(-90)" textAnchor="middle" fill="#334155" fontSize="12">{measure} ({unit})</text>
        <text x="246" y="214" textAnchor="middle" fill="#334155" fontSize="13">Date</text>
        {data.values.map((_, index) => <g key={index}>
            <path d={`M${xAt(index)} ${g.top}V${g.bottom + 5}`} stroke="#cbd5e1" />
            <text x={xAt(index)} y="196" textAnchor="middle" fill="#334155" fontSize="12">May {data.firstDay + index}</text>
        </g>)}
        {complete && <polyline points={data.values.map((value, index) => `${xAt(index)},${yAt(value)}`).join(' ')}
            stroke="#1e40af" strokeWidth="2.6" fill="none" data-role="dated-observations-line" />}
        {complete && data.values.map((value, index) => {
            const emphasized = highlight && (index === data.intervalStart || index === data.intervalEnd);
            return <g key={index} data-role={emphasized ? 'interval-endpoint' : undefined}>
                <circle cx={xAt(index)} cy={yAt(value)} r={emphasized ? 5 : 3.5} fill={emphasized ? '#047857' : '#1e40af'} />
                <text x={xAt(index)} y={yAt(value) - 7} textAnchor="middle" fontSize="12"
                    fontWeight={emphasized ? 700 : 500} fill="#172554" paintOrder="stroke" stroke="white" strokeWidth="3">{value}</text>
            </g>;
        })}
    </svg>;
}

export function DatedSeries({data, viewId, reading, answer}: {
    data: DatedObservationsProblem; viewId: string; reading: boolean; answer: boolean;
}) {
    if (!isDatedObservations(data)) throw new ViewValidationError(viewId, 'Expected six successive dated observations.');
    const [measure, unit] = measures[data.measure];
    const lowDate = data.firstDay + data.intervalStart;
    const highDate = data.firstDay + data.intervalEnd;
    const first = data.values[data.intervalStart];
    const last = data.values[data.intervalEnd];
    const difference = last - first;
    return <ExerciseCard title={measure}>
        <p>{reading ? `Describe the overall change from May ${lowDate} to May ${highDate}. Name the starting and ending measurements and explain the change.`
            : 'Plot the observations on the labelled axes. Put the dates in order and join the successive points.'}</p>
        <div className="flex items-start gap-4">
            {!reading && <table aria-label="Dated measurement records" className="min-w-[155px] border-collapse text-base">
                <thead className="bg-slate-100"><tr><th className="border border-slate-300 p-2 text-left">Date</th>
                    <th className="border border-slate-300 p-2 text-left">Value ({unit})</th></tr></thead>
                <tbody>{data.values.map((value, index) => <tr key={index}>
                    <th scope="row" className="border border-slate-300 p-2 text-left font-medium">May {data.firstDay + index}</th>
                    <td className="border border-slate-300 p-2">{value}</td>
                </tr>)}</tbody>
            </table>}
            <SeriesPlot data={data} complete={reading || answer} highlight={reading && answer} />
        </div>
        {answer && <WorkedAnswer>
            {reading ? <p>The value goes from {first} {unit} on May {lowDate} to {last} {unit} on May {highDate}.
                {' '}{difference === 0 ? 'The start and end values are equal, so the overall change is zero.'
                    : `The endpoint difference is ${last} − ${first} = ${difference}. This is a ${difference < 0 ? 'decrease' : 'rise'} of ${Math.abs(difference)} ${unit}.`}</p>
                : <p>The six observations are plotted at their dates and joined in chronological order.</p>}
        </WorkedAnswer>}
    </ExerciseCard>;
}
