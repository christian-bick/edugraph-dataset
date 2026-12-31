import type {StatisticalCategory, StatisticalGraphProblem} from '../../../../types/problems.ts';
import {categoryLabel} from '../helpers.ts';
import type {DigitalFrequencyDisplayViewConfig} from './spec.ts';

export const formatDetails = {
    table: {name: 'Table', labelNames: ['First column heading', 'Second column heading']},
    bar: {name: 'Bar graph', labelNames: ['Vertical axis label', 'Horizontal axis label']},
    picture: {name: 'Picture graph', labelNames: ['Row heading', 'Symbol column heading']}
} as const;

export type DisplayFormat = keyof typeof formatDetails;

interface PreviewProps {
    format: NonNullable<DigitalFrequencyDisplayViewConfig['format']>;
    rows: readonly StatisticalCategory[];
    headings: readonly [string, string];
    scale: StatisticalGraphProblem['scale'];
}

function TableDisplay({rows, headings}: PreviewProps) {
    return <table aria-label="Frequency table" className="w-full border-collapse text-left">
        <thead className="bg-indigo-50">
            <tr>{headings.map((heading, index) => <th key={index} scope="col" className="border border-slate-300 p-2">{heading}</th>)}</tr>
        </thead>
        <tbody>
            {rows.length === 0 && [0, 1].map(row => <tr key={row} aria-hidden="true">
                <td className="h-9 border border-slate-300" /><td className="border border-slate-300" />
            </tr>)}
            {rows.map(({id, count}) => <tr key={id} className="border border-slate-300">
                <th scope="row" className="border border-slate-300 p-2 font-normal">{categoryLabel(id)}</th>
                <td className="p-2 tabular-nums">{count}</td>
            </tr>)}
        </tbody>
    </table>;
}

function BarDisplay({rows, headings, scale}: PreviewProps) {
    const axisStart = 102;
    const axisLength = 224;
    const baseline = 126;
    const unitWidth = axisLength / 8;
    const description = ['Frequency bar graph', ...rows.map(({id, count}) => `${categoryLabel(id)}: ${count}`)].join('. ');
    return <svg role="img" aria-label={description} viewBox="0 0 352 176" className="w-full">
        <text x="12" y="12" className="fill-slate-700 text-xs font-semibold">{headings[0]}</text>
        {[0, 2, 4, 6, 8].map(tick => {
            const x = axisStart + tick * unitWidth;
            return <g key={tick}>
                <line x1={x} y1="20" x2={x} y2={baseline} stroke={tick === 0 ? '#334155' : '#cbd5e1'} />
                <text x={x} y="144" textAnchor="middle" className="fill-slate-700 text-xs">{tick * scale}</text>
            </g>;
        })}
        <line x1={axisStart} y1={baseline} x2={axisStart + axisLength} y2={baseline} stroke="#334155" />
        {rows.map(({id, count}, index) => {
            const y = 26 + index * 33;
            return <g key={id} data-category={id}>
                <text x={axisStart - 8} y={y + 15} textAnchor="end" className="fill-slate-900 text-sm">{categoryLabel(id)}</text>
                <rect x={axisStart} y={y} width={count / scale * unitWidth} height="20" fill="#4f46e5">
                    <title>{`${categoryLabel(id)}: ${count}`}</title>
                </rect>
            </g>;
        })}
        <text x={axisStart + axisLength / 2} y="165" textAnchor="middle"
            className="fill-slate-700 text-xs font-semibold">{headings[1]}</text>
    </svg>;
}

const markerStyle = 'inline-block size-3.5 shrink-0 rounded-sm bg-indigo-600';

function PictureDisplay({rows, headings, scale}: PreviewProps) {
    return <div role="group" aria-label="Frequency picture graph">
        <div className="grid grid-cols-[7rem_1fr] border-b border-slate-300 pb-2 text-sm font-semibold">
            <span>{headings[0]}</span><span>{headings[1]}</span>
        </div>
        {rows.length === 0 && <div aria-hidden="true" className="divide-y divide-slate-200 border-b border-slate-200">
            <div className="h-8" /><div className="h-8" />
        </div>}
        {rows.map(({id, count}) =>
            <div key={id} className="grid grid-cols-[7rem_1fr] items-center border-b border-slate-200 py-2" data-category={id}>
                <span>{categoryLabel(id)}</span>
                <div role="img" aria-label={`${count} items`} className="flex flex-wrap gap-1">
                    {Array.from({length: count / scale}, (_, index) =>
                        <span key={index} aria-hidden="true" className={markerStyle} />)}
                </div>
            </div>
        )}
        <p className="mt-3 flex items-center gap-2 text-sm text-slate-700">
            <span aria-hidden="true" className={markerStyle} /> equals {scale} {scale === 1 ? 'item' : 'items'}
        </p>
    </div>;
}

export function DisplayPreview(props: PreviewProps) {
    switch (props.format) {
        case 'table': return <TableDisplay {...props} />;
        case 'bar': return <BarDisplay {...props} />;
        case 'picture': return <PictureDisplay {...props} />;
    }
}
