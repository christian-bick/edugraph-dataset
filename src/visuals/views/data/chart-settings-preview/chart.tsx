import type {ChartSourceRow, SourceChartType} from '../../../../types/chart-source-range.ts';
import {bins, boxPoints, chartNames, counts, type SourceSelection} from './selection.ts';

const colors = ['#bfdbfe', '#fde68a', '#bbf7d0', '#e9d5ff', '#fecaca', '#bae6fd', '#fbcfe8', '#fed7aa'];

function Pie({rows}: {rows: readonly ChartSourceRow[]}) {
    const total = rows.reduce((sum, row) => sum + row.value, 0);
    const pointAt = (value: number, radius: number) =>
        [100 + radius * Math.sin(value * 2 * Math.PI / total), 98 - radius * Math.cos(value * 2 * Math.PI / total)];
    let position = 0;
    return <svg viewBox="0 0 250 198" className="block h-auto w-full max-w-[330px]" role="img" aria-label="Sector chart of the selected rows">
        {rows.map(({label, value}, index) => {
            const start = pointAt(position, 84);
            const [x, y] = pointAt(position + value / 2, 52);
            position += value;
            return <g key={label}>
                <path d={`M100 98 L${start.join(' ')} A84 84 0 ${value * 2 > total ? 1 : 0} 1 ${pointAt(position, 84).join(' ')} Z`}
                    fill={colors[index]} stroke="#334155" strokeWidth="1.5" />
                <text x={x} y={y + 3} textAnchor="middle" fill="#172554" fontSize="12"
                    paintOrder="stroke" stroke={colors[index]} strokeWidth="2">{label}</text>
            </g>;
        })}
    </svg>;
}

function DataPlot({rows, type, binWidth}: {rows: readonly ChartSourceRow[]; type: 'bar' | 'line' | 'histogram'; binWidth: number}) {
    const histogram = type === 'histogram';
    const line = type === 'line';
    const bars = histogram ? bins(rows, binWidth).map(({low, high, value}) => ({label: `${low}–${high}`, value})) : line ? rows : counts(rows);
    const maximum = Math.max(...bars.map(({value}) => value));
    const stride = maximum > 6 ? Math.ceil(maximum / 5) : 1;
    const ticks = Array.from({length: Math.ceil(maximum / stride) + 1}, (_, index) => index * stride);
    const top = 14, left = 37, bottom = 132, right = 326;
    const space = (right - left) / bars.length;
    const x = (index: number) => left + space * (index + .5);
    const y = (value: number) => bottom - value * (bottom - top) / ticks.at(-1)!;
    return <svg viewBox="0 0 338 167" className="block h-auto w-full" role="img" aria-label={chartNames[type]}>
        {ticks.map(tick => <g key={tick}><path d={`M${left} ${y(tick)}H${right}`} stroke="#e2e8f0" />
            <text x={left - 7} y={y(tick) + 4} textAnchor="end" fill="#334155" fontSize="11">{tick}</text></g>)}
        <path d={`M${left} ${top}V${bottom}H${right}`} stroke="#334155" fill="none" />
        {line && <polyline points={bars.map(({value}, index) => `${x(index)},${y(value)}`).join(' ')} stroke="#1e40af" strokeWidth="2.2" fill="none" />}
        {bars.map(({label, value}, index) => {
            const width = space * (histogram ? 1 : .65);
            return <g key={label}>
                {line ? <circle cx={x(index)} cy={y(value)} r="3" fill="#1e40af" />
                    : <rect x={x(index) - width / 2} y={y(value)} width={width} height={bottom - y(value)} fill="#bfdbfe" stroke="#1e40af" />}
                <text x={x(index)} y="150" textAnchor="middle" fill="#334155" fontSize="11">{label}</text>
            </g>;
        })}
    </svg>;
}

function Box({rows}: {rows: readonly ChartSourceRow[]}) {
    const [min, q1, middle, q3, max] = boxPoints(rows);
    const low = Math.floor((min - 1) / 5) * 5, high = Math.ceil((max + 1) / 5) * 5;
    const x = (value: number) => 25 + (value - low) * 287 / (high - low);
    return <svg viewBox="0 0 338 115" className="block h-auto w-full" role="img" aria-label="Box plot using the median of each half">
        <g stroke="#047857" strokeWidth="2">
            <path d={`M${x(min)} 39H${x(max)} M${x(min)} 29V49 M${x(max)} 29V49`} fill="none" />
            <rect x={x(q1)} y="22" width={x(q3) - x(q1)} height="34" fill="#d1fae5" />
            <path d={`M${x(middle)} 22V56`} />
        </g>
        <path d="M25 79H312" stroke="#334155" />
        {Array.from({length: (high - low) / 5 + 1}, (_, index) => low + 5 * index).map(tick => <g key={tick}>
            <path d={`M${x(tick)} 75V84`} stroke="#334155" />
            <text x={x(tick)} y="99" textAnchor="middle" fill="#334155" fontSize="11">{tick}</text>
        </g>)}
    </svg>;
}

export function SpreadsheetChart({selection, type, binWidth}: {selection: SourceSelection; type: SourceChartType; binWidth: number}) {
    if (type === 'pie') return <Pie rows={selection.rows} />;
    if (type === 'box') return <Box rows={selection.rows} />;
    return <DataPlot type={type} rows={selection.rows} binWidth={binWidth} />;
}
