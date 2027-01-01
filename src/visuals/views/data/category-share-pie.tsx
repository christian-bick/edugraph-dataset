import {categoryTotal, type CategorySharesProblem} from '../../../types/category-shares.ts';
import {isCategoryShares} from '../../../types/problem-guards/category-shares.ts';
import {ViewValidationError} from '../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../quantitative-display.tsx';

const colors = ['#bfdbfe', '#fde68a', '#bbf7d0', '#e9d5ff'] as const;
const pointAt = (angle: number, radius: number) => [120 + radius * Math.cos(angle), 120 + radius * Math.sin(angle)];
const radians = (part: number, whole: number) => (part / whole) * 2 * Math.PI - Math.PI / 2;

function Pie({data, blank, reading}: {data: CategorySharesProblem; blank: boolean; reading: boolean}) {
    const total = categoryTotal(data.categories);
    let before = 0;
    return <svg viewBox="0 0 240 240" className="block h-auto w-full max-w-[330px]" role="img"
        aria-label={blank ? 'A blank circle with its center and starting ray' : 'Sector chart of category shares'}>
        {blank ? <>
            <circle cx="120" cy="120" r="105" fill="#f8fafc" stroke="#334155" strokeWidth="1.6" />
            <path d="M120 120V15" stroke="#334155" strokeWidth="1.6" />
            <circle cx="120" cy="120" r="3" fill="#334155" />
        </> : data.categories.map(({name, count}, index) => {
            const start = radians(before, total);
            before += count;
            const end = radians(before, total);
            const highlighted = reading && index === data.focus;
            const [x, y] = pointAt((start + end) / 2, 67);
            return <g key={name}>
                <path d={`M120 120 L${pointAt(start, 105).join(' ')} A105 105 0 ${count * 2 > total ? 1 : 0} 1 ${pointAt(end, 105).join(' ')} Z`}
                    fill={colors[index]} stroke={highlighted ? '#1e293b' : '#475569'} strokeWidth={highlighted ? 2.5 : 1.2}
                    data-role={highlighted ? 'selected-sector' : 'category-sector'} />
                <text x={x} y={y + 3} textAnchor="middle" fill="#0f172a" fontSize="12" fontWeight={highlighted ? 700 : 600}
                    paintOrder="stroke" stroke={colors[index]} strokeWidth="1.4">{name}</text>
                {highlighted && <text x={x} y={y + 17} textAnchor="middle" fill="#0f172a" fontSize="12">{count * 360 / total}°</text>}
            </g>;
        })}
    </svg>;
}

export function CategorySharePie({data, viewId, reading, answer}: {
    data: CategorySharesProblem; viewId: string; reading: boolean; answer: boolean;
}) {
    if (!isCategoryShares(data)) throw new ViewValidationError(viewId, 'Expected one exact category partition.');
    const total = categoryTotal(data.categories);
    const focus = data.categories[data.focus];
    const angle = focus.count * 360 / total;
    return <ExerciseCard title={data.context}>
        <p>{reading ? `What share of the whole does the ${focus.name} sector represent? Explain what the denominator counts.`
            : 'Draw a sector for each category. Use the category’s share of the total to choose its angle and write its label.'}</p>
        <div className="flex items-start gap-5">
            <Pie data={data} blank={!reading && !answer} reading={reading} />
            {!reading && <table className="min-w-[220px] border-collapse text-left text-base" aria-label="Category counts and share angles">
                <thead className="bg-slate-100"><tr><th className="border border-slate-300 p-2">Category</th>
                    <th className="border border-slate-300 p-2">Count</th>{answer && <th className="border border-slate-300 p-2">Sector angle</th>}</tr></thead>
                <tbody>{data.categories.map(({name, count}) => <tr key={name}>
                    <th className="border border-slate-300 p-2 font-medium" scope="row">{name}</th>
                    <td className="border border-slate-300 p-2">{count}</td>
                    {answer && <td className="border border-slate-300 bg-emerald-50 p-2">{count * 360 / total}°</td>}
                </tr>)}</tbody>
            </table>}
        </div>
        {answer && <WorkedAnswer>
            {reading ? <p>The sector covers {angle}° out of 360°, so its share is {angle}/360.
                The denominator 360 counts the degrees in the full circle, which represents all observations.</p> :
                <p>There are {total} observations in all. Multiply each category’s count divided by {total} by 360°.
                    The four sector angles sum to 360°.</p>}
        </WorkedAnswer>}
    </ExerciseCard>;
}
