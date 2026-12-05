import type {ReactNode} from 'react';
import {comparativeStatistics} from '../../../types/problem-guards/comparative-samples.ts';
import type {ComparativeSamplesProblem} from '../../../types/problems.ts';
import {distributionUnit, distributionValue} from './numerical-distribution-format.tsx';

const measures = {
    'mean-mad': {center: 'mean', spread: 'MAD', fullSpread: 'mean absolute deviation (MAD)'},
    'median-iqr': {center: 'median', spread: 'IQR', fullSpread: 'interquartile range (IQR)'}
} as const;

export function comparisonPresentation(data: ComparativeSamplesProblem) {
    const {study} = data.groups[0];
    const unit = study.attribute.kind === 'count' ? study.attribute.countedObject : distributionUnit(study);
    return {...measures[data.statistics], unit, attribute: study.attribute.name};
}

export function ComparisonCard({title, children}: {title: string; children: ReactNode}) {
    return <main className="w-[760px] max-w-[96vw] space-y-3 rounded-2xl border border-slate-200 bg-slate-50 p-5 text-lg text-slate-900">
        <h1 className="text-2xl font-semibold">{title}</h1>
        {children}
    </main>;
}

export function ComparisonSummaries({data}: {data: ComparativeSamplesProblem}) {
    const {center, fullSpread, unit} = comparisonPresentation(data);
    return <table className="w-full border-collapse text-left text-base" data-role="comparison-summaries">
        <thead className="bg-slate-200">
            <tr><th scope="col" className="px-3 py-1">Group</th>
                <th scope="col" className="px-3 py-1 capitalize">{center} ({unit})</th>
                <th scope="col" className="px-3 py-1 capitalize">{fullSpread} ({unit})</th></tr>
        </thead>
        <tbody>{data.groups.map(group => {
            const values = comparativeStatistics(group, data.statistics);
            return <tr key={group.study.id} className="border-b border-slate-200 bg-white">
                <th scope="row" className="px-3 py-1 font-normal">{group.study.populationName}</th>
                <td className="px-3 py-1 font-mono" data-role="group-center">{distributionValue(values.center)}</td>
                <td className="px-3 py-1 font-mono" data-role="group-spread">{distributionValue(values.spread)}</td>
            </tr>;
        })}</tbody>
    </table>;
}

export function AlignedSampleDotPlots({data}: {data: Extract<ComparativeSamplesProblem, {profile: 'spread-scaled-overlap'}>}) {
    const {ticks} = data.groups[0].plots.valueAxis;
    const {attribute, unit} = comparisonPresentation(data);
    const width = 704;
    const left = 40;
    const right = 664;
    const intervalWidth = (right - left) / (ticks.length - 1);
    const rowHeight = 62 + Math.max(...data.groups.map(group => group.shapeFacts.maximumFrequency)) * 14;
    return <svg viewBox={`0 0 ${width} ${rowHeight * 2 + 20}`} className="w-full"
        role="img" aria-label="Two dot plots on the same measurement scale" data-role="aligned-comparison-plots">
        {data.groups.map((group, groupIndex) => {
            const rowTop = rowHeight * groupIndex;
            const base = rowTop + rowHeight - 29;
            const color = groupIndex === 0 ? '#0369a1' : '#9a3412';
            return <g key={group.study.id} data-role="comparison-dot-plot">
                <text x={left} y={rowTop + 15} fill={color} fontSize={15} fontWeight={600}>{group.study.populationName}</text>
                <line x1={left} y1={base} x2={right} y2={base} stroke="#475569" strokeWidth={2} />
                {ticks.map((tick, index) => {
                    const x = left + index * intervalWidth;
                    const label = distributionValue(tick);
                    return <g key={label} data-plot-tick={label}>
                        <line x1={x} y1={base - 4} x2={x} y2={base + 4} stroke="#475569" />
                        <text x={x} y={base + 21} textAnchor="middle" fill="#334155" fontSize={13}>{label}</text>
                    </g>;
                })}
                {group.plots.dots.map(dot => {
                    const {numerator, denominator} = dot.valueLocation.axisPosition;
                    return <circle key={dot.recordId} cx={left + numerator / denominator * intervalWidth}
                        cy={base - dot.stackOrdinal * 14} r={5} fill={color} data-recorded-value={distributionValue(dot.valueLocation.value)} />;
                })}
            </g>;
        })}
        <text x={width / 2} y={rowHeight * 2 + 11} textAnchor="middle" fill="#334155" fontSize={14}>{attribute} ({unit})</text>
    </svg>;
}
