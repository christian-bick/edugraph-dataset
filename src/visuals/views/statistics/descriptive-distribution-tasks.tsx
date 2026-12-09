import type {ComparativeDistributionProblem, DistributionSummaryGroup, FittedNormalDistributionProblem} from '../../../types/descriptive-distribution-problems.ts';
import {ExerciseCard, WorkedAnswer} from '../quantitative-display.tsx';

const decimal = (n: number) => Number(n.toFixed(2)).toString();

function DotPlot({name, values, min, max}: {name: string; values: readonly number[]; min: number; max: number}) {
    const X = (value: number) => 38 + 488 * (value - min) / (max - min);
    const step = Math.max(1, Math.ceil((max - min) / 8));
    const ticks = Array.from({length: 1 + Math.floor((max - min) / step)}, (_, index) => min + index * step);
    const counts = new Map<number, number>();
    return <svg className="w-full" viewBox="0 0 562 102" role="img" aria-label={name}>
        <text x="38" y="13" fontSize="13" fontWeight="bold">{name}</text>
        <line x1="38" x2="526" y1="75" y2="75" stroke="#334155" />
        {ticks.map(tick => <g key={tick}><line x1={X(tick)} x2={X(tick)} y1="75" y2="81" stroke="#334155" />
            <text x={X(tick)} y="94" textAnchor="middle" fontSize="12">{tick}</text></g>)}
        {values.map((value, i) => {
            const count = counts.get(value) ?? 0;
            counts.set(value, count + 1);
            return <circle key={i} cx={X(value)} cy={69 - 9 * count} r="3.6" fill="#1e40af" />;
        })}
    </svg>;
}

function SummaryTable({data}: {data: ComparativeDistributionProblem}) {
    const names = ['Group A', 'Group B'];
    const rows: {title: string; summary: DistributionSummaryGroup}[] = data.groups.map((summary, i) => ({
        title: names[i]!, summary
    }));
    if (data.extreme) rows.push({title: `${names[data.extreme.group]} with the extreme value`, summary: data.extreme.retained});
    return <table className="w-full text-center tabular-nums">
        <thead><tr><th>Group</th><th>Mean</th><th>Standard deviation</th><th>Median</th><th>IQR</th></tr></thead>
        <tbody>{rows.map(({title, summary}) => <tr key={title}>
            <th className="text-left">{title}</th>
            <td>{decimal(summary.mean)}</td><td>{decimal(summary.standardDeviation)}</td>
            <td>{decimal(summary.median)}</td><td>{decimal(summary.iqr)}</td>
        </tr>)}</tbody>
    </table>;
}

function compare(first: number, second: number, statistic: string, unit: string): string {
    if (Math.abs(first - second) < 0.00001) return `Both groups have the same ${statistic}, ${decimal(first)} ${unit}.`;
    return `Group ${first > second ? 'A' : 'B'} has the higher ${statistic} by ${decimal(Math.abs(first - second))} ${unit}.`;
}

export function ComparativeDistributionTask({mode, data, answer}: {
    mode: 'Compare' | 'Extreme'; data: ComparativeDistributionProblem; answer: boolean;
}) {
    const {groups, context, shape, strategy, extreme} = data;
    const labels = context === 'seedling' ? {measurement: 'seedling heights', unit: 'cm'} : {measurement: 'course times', unit: 'seconds'};
    const values = groups.flatMap(group => group.values);
    const min = Math.min(...values), max = Math.max(...values);
    const mean = strategy === 'mean-sd';
    const centers = groups.map(group => mean ? group.mean : group.median);
    const spreads = groups.map(group => mean ? group.standardDeviation : group.iqr);
    const center = mean ? 'mean' : 'median', spread = mean ? 'standard deviation' : 'interquartile range';

    return <ExerciseCard title={mode === 'Compare' ? 'Compare two distributions' : 'Interpret an extreme observation'}>
        <p>Two groups were measured for their {labels.measurement} in {labels.unit}. The groups are shown on the same scale.</p>
        {groups.map((group, i) => <DotPlot key={i} name={i === 0 ? 'Group A' : 'Group B'} values={group.values} min={min} max={max} />)}
        {mode === 'Compare'
            ? <p>Which pair of statistics is more appropriate for these shapes, mean and standard deviation or median and
                interquartile range? Explain your choice and compare the groups in context.</p>
            : <p>A verified observation of {extreme?.value} {labels.unit} also belongs to Group {extreme?.group === 0 ? 'A' : 'B'}.
                Describe the shapes, center and spread of the distributions. Use the {center} and {spread} to explain how
                including the observation changes the comparison.</p>}
        <p>For quartiles, take the median of each half after leaving out the overall median when the count is odd.
            For standard deviation, divide the sum of squared deviations by the number of records.</p>
        <SummaryTable data={data} />
        {answer && <WorkedAnswer>
            <p>The original distributions are {shape}. {mean
                ? 'The balanced sides make the mean and standard deviation reasonable summaries.'
                : 'The longer upper tails make the median and interquartile range more resistant summaries.'}</p>
            <p>{compare(centers[0]!, centers[1]!, center, labels.unit)} {compare(spreads[0]!, spreads[1]!, spread, labels.unit)}</p>
            {mode === 'Extreme' && extreme && <>
                <p>Including {extreme.value} {labels.unit} lengthens the upper tail of Group {extreme.group === 0 ? 'A' : 'B'}.
                    Its {center} moves from {decimal(centers[extreme.group]!)} to
                    {' '}{decimal(mean ? extreme.retained.mean : extreme.retained.median)} {labels.unit}.
                    Its {spread} moves from {decimal(spreads[extreme.group]!)} to
                    {' '}{decimal(mean ? extreme.retained.standardDeviation : extreme.retained.iqr)} {labels.unit}.</p>
                <p>{compare(extreme.group === 0 ? (mean ? extreme.retained.mean : extreme.retained.median) : centers[0]!,
                    extreme.group === 1 ? (mean ? extreme.retained.mean : extreme.retained.median) : centers[1]!, center, labels.unit)}
                    {' '}{compare(extreme.group === 0 ? (mean ? extreme.retained.standardDeviation : extreme.retained.iqr) : spreads[0]!,
                    extreme.group === 1 ? (mean ? extreme.retained.standardDeviation : extreme.retained.iqr) : spreads[1]!, spread, labels.unit)}</p>
            </>}
        </WorkedAnswer>}
    </ExerciseCard>;
}

const cumulative: Readonly<Record<number, number>> = {
    [-2]: 0.02275, [-1.5]: 0.06681, [-1]: 0.15866, [0]: 0.5,
    [0.5]: 0.69146, [1]: 0.84134, [1.5]: 0.93319, [2]: 0.97725
};

function NormalPercentageTask({data, answer, technology}: {
    data: FittedNormalDistributionProblem; answer: boolean; technology?: 'calculator' | 'spreadsheet' | 'cumulative table';
}) {
    const {mean, standardDeviation} = data.summary;
    const {lowerZ, upperZ, kind} = data.interval;
    const lower = mean + standardDeviation * lowerZ, upper = mean + standardDeviation * upperZ;
    const comparison = kind === 'below' ? `below ${upper}` : kind === 'above' ? `above ${lower}` : `between ${lower} and ${upper}`;
    const lo = cumulative[lowerZ]!, hi = cumulative[upperZ]!;
    const area = kind === 'below' ? hi : kind === 'above' ? 1 - lo : hi - lo;
    const arithmetic = kind === 'below' ? hi.toFixed(5) : kind === 'above' ? `1 − ${lo.toFixed(5)}` : `${hi.toFixed(5)} − ${lo.toFixed(5)}`;
    const normalCdf = (threshold: number) => `NORM.DIST(${threshold}, ${mean}, ${standardDeviation}, TRUE)`;
    const spreadsheet = kind === 'below' ? normalCdf(upper) : kind === 'above' ? `1-${normalCdf(lower)}` : `${normalCdf(upper)}-${normalCdf(lower)}`;
    return <ExerciseCard title="Estimate a population percentage">
        <p>A fitted normal model for {data.quantity} of {data.population} has mean {mean} {data.unit} and
            standard deviation {standardDeviation} {data.unit}.</p>
        <p>Use a {technology} to estimate the percentage of the population with measurements {comparison} {data.unit}.
            Round the percentage to one decimal place.</p>
        {technology === 'cumulative table' && <table className="w-full text-center tabular-nums">
            <thead><tr><th>z</th>{Object.keys(cumulative).map(Number).sort((a, b) => a - b).map(z => <th key={z}>{z}</th>)}</tr></thead>
            <tbody><tr><th>P(Z ≤ z)</th>{Object.keys(cumulative).map(Number).sort((a, b) => a - b)
                .map(z => <td key={z}>{cumulative[z]!.toFixed(5)}</td>)}</tr></tbody>
        </table>}
        {answer && <WorkedAnswer>
            {technology === 'calculator' && <p>Enter normalcdf({kind === 'below' ? '−∞' : lower},
                {' '}{kind === 'above' ? '∞' : upper}, {mean}, {standardDeviation}). Use your calculator’s infinite
                bound or a value far beyond the model’s tail.</p>}
            {technology === 'spreadsheet' && <p>Enter ={spreadsheet}.</p>}
            {technology === 'cumulative table' && <p>Standardize each relevant boundary using (x − {mean})/{standardDeviation}.
                {kind !== 'below' && <span> For {lower} this gives {lowerZ}.</span>}
                {kind !== 'above' && <span> For {upper} this gives {upperZ}.</span>}
                {' '}The needed area is {arithmetic}.</p>}
            <p>The area is approximately {area.toFixed(5)}. The model estimates that {(100 * area).toFixed(1)}% of
                {' '}{data.population} have measurements {comparison} {data.unit}.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}

export function NormalDistributionTask({mode, data, answer, technology}: {
    mode: 'Fit' | 'Assess' | 'Area'; data: FittedNormalDistributionProblem; answer: boolean;
    technology?: 'calculator' | 'spreadsheet' | 'cumulative table';
}) {
    if (mode === 'Area') return <NormalPercentageTask data={data} answer={answer} technology={technology} />;
    const {values, mean, standardDeviation} = data.summary;
    return <ExerciseCard title={mode === 'Fit' ? 'Fit a normal model' : 'Assess a normal model'}>
        <p>These are observed {data.quantity} from {data.population}, measured in {data.unit}.</p>
        <DotPlot name={data.quantity} values={values} min={values[0]!} max={values.at(-1)!} />
        {mode === 'Fit' ? <>
            <p>Values in order. {values.join(', ')}.</p>
            <p>Fit a normal model by finding the mean and standard deviation. For the standard deviation, divide
                the sum of squared deviations by {values.length}.</p>
            {answer && <WorkedAnswer>
                <p>Mean = {values.reduce((sum, value) => sum + value, 0)}/{values.length} = {decimal(mean)} {data.unit}.</p>
                <p>Standard deviation = √({decimal(standardDeviation ** 2 * values.length)}/{values.length})
                    = {decimal(standardDeviation)} {data.unit}.</p>
                <p>The fitted normal model has center {decimal(mean)} {data.unit} and scale {decimal(standardDeviation)} {data.unit}.</p>
            </WorkedAnswer>}
        </> : <>
            <p>Is a normal model a reasonable description of this distribution? Refer to its shape.</p>
            {answer && <WorkedAnswer><p>{{
                'bell-shaped': 'The data have a single central peak with roughly balanced tails. A normal model is a reasonable starting point.',
                'right-skewed': 'The measurements are concentrated near the lower end with a long upper tail. A symmetric normal model misses that skew.',
                'two-peaked': 'There are two clusters with a gap between them. A normal model has a single peak and misses this pattern.'
            }[data.shape]}</p></WorkedAnswer>}
        </>}
    </ExerciseCard>;
}
