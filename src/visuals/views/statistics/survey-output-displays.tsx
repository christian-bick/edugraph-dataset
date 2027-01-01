import {type SurveyOutputRecord, type SurveyOutputTopic, surveyOutputTopics} from '../../../types/survey-output.ts';

const header = 'border border-slate-300 bg-slate-100 px-2 py-1 text-left';
const cell = 'border border-slate-300 px-2 py-1';

export function SurveySheet({topic, rows}: {topic: SurveyOutputTopic; rows: readonly SurveyOutputRecord[]}) {
    const {variable, groupName, groups, categories} = surveyOutputTopics[topic];
    return <table className="w-full border-collapse text-sm" data-role="survey-source">
        <thead>
            <tr>{['', 'A', 'B', 'C'].map((column, i) => <th key={column || i} scope="col" className={header}>{column}</th>)}</tr>
            <tr>{['1', 'Record', groupName, variable].map(column => <th key={column} scope="col" className={header}>{column}</th>)}</tr>
        </thead>
        <tbody>{rows.map(row => <tr key={row.id} data-record={row.id}>
            <th scope="row" className={header}>{row.id + 1}</th><td className={cell}>R{row.id}</td>
            <td className={cell}>{groups[row.group]}</td><td className={cell}>{categories[row.category]}</td>
        </tr>)}</tbody>
    </table>;
}

export function SurveyCountTable({categories, counts}: {categories: readonly string[]; counts: readonly number[]}) {
    return <table className="w-full border-collapse text-sm" data-role="survey-count-output">
        <thead><tr><th scope="col" className={header}>Category</th><th scope="col" className={header}>Count</th></tr></thead>
        <tbody>{categories.map((category, i) => <tr key={category}>
            <th scope="row" className={cell}>{category}</th><td className={cell}>{counts[i]}</td>
        </tr>)}</tbody>
    </table>;
}

export function SurveyBars({categories, counts, maximum, selected}: {
    categories: readonly string[]; counts: readonly number[]; maximum: number; selected?: number;
}) {
    const step = maximum <= 8 ? 1 : 2;
    const upper = Math.ceil(maximum / step) * step;
    const spacing = 224 / upper;
    const x = 81;
    const ticks = Array.from({length: upper / step + 1}, (_, index) => index * step);
    return <svg viewBox="0 0 322 162" className="block h-auto w-full rounded-md border border-slate-200 bg-white"
        role="img" aria-label="Bar chart of category counts" data-role="survey-bar-chart">
        {ticks.map(tick => <g key={tick}>
            <path d={`M${x + tick * spacing} 18v103`} stroke={tick === 0 ? '#334155' : '#cbd5e1'} />
            <text x={x + tick * spacing} y="135" textAnchor="middle" fill="#334155" fontSize="11">{tick}</text>
        </g>)}
        {categories.map((category, i) => <g key={category} data-category={category} data-count={counts[i]}>
            <text x={x - 6} y={38 + 33 * i} textAnchor="end" fill="#1e293b" fontSize="12">{category}</text>
            <rect x={x + .5} y={25 + 33 * i} width={counts[i]! * spacing} height="18"
                fill={i === selected ? '#9a4111' : '#1f6487'} />
        </g>)}
        <text x="192" y="152" textAnchor="middle" fill="#334155" fontSize="11">Responses</text>
    </svg>;
}
