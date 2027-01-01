import type {BinomialSampleContext, BinomialSampleCounts, NormalPrecisionSample} from '../../../types/binomial-samples.ts';

export const sampleContext = {
    inspection: {setup: 'Inspect items made on the same production line.', outcome: 'an item passes inspection', successes: 'items passed'},
    game: {setup: 'Play fresh rounds on a game device with a fixed setting.', outcome: 'a round is a win', successes: 'rounds were wins'},
    germination: {setup: 'Plant seeds of the same kind under the same conditions.', outcome: 'a seed sprouts', successes: 'seeds sprouted'}
} satisfies Record<BinomialSampleContext, {setup: string; outcome: string; successes: string}>;

export const proportion = new Intl.NumberFormat('en', {style: 'percent', maximumFractionDigits: 1});

export function SampleCounts({sample, successText}: {sample: BinomialSampleCounts; successText: string}) {
    const {trials, hits} = sample;
    const marks = Array.from({length: trials}, (_, i) => <rect key={i} x={(i % 15) * 17 + 3} y={Math.floor(i / 15) * 17 + 3}
        width="13" height="13" rx="2" fill={i < hits ? '#176886' : '#cbd5e1'} />);
    return <figure className="space-y-2 rounded-md border border-slate-200 bg-slate-50 p-3" data-role="binomial-sample-counts">
        <figcaption className="font-semibold">{hits} of {trials} {successText}.</figcaption>
        <svg viewBox={`0 0 257 ${Math.ceil(trials / 15) * 17 + 2}`} className="block h-auto w-full max-w-[330px]" role="img"
            aria-label={`A square for each trial, grouped into ${hits} successes and ${trials - hits} other outcomes`}>
            {marks}
        </svg>
        <div className="flex flex-wrap gap-3 text-sm text-slate-700">
            <span><span className="mr-1 inline-block h-3 w-3 rounded-sm bg-[#176886]" /> Success</span>
            <span><span className="mr-1 inline-block h-3 w-3 rounded-sm bg-slate-300" /> Other outcome</span>
        </div>
    </figure>;
}

export function SampleIntervals({samples}: {samples: readonly NormalPrecisionSample[]}) {
    const start = 85, axisWidth = 408, axisY = 114;
    const x = (percent: number) => start + axisWidth * percent;
    return <svg viewBox="0 0 530 157" className="mx-auto block h-auto w-full max-w-[530px] rounded-md border border-slate-200 bg-white"
        role="img" aria-label="Two confidence intervals on a common percentage scale" data-role="binomial-interval-chart">
        {[0, 0.25, 0.5, 0.75, 1].map(tick => <g key={tick}>
            <line x1={x(tick)} y1="13" x2={x(tick)} y2={axisY} stroke="#dbe4eb" />
            <text x={x(tick)} y="131" textAnchor="middle" fill="#334155" fontSize="12">{proportion.format(tick)}</text>
        </g>)}
        <line x1={start} y1={axisY} x2={start + axisWidth} y2={axisY} stroke="#64748b" />
        {samples.map(({trials, hits, interval: [lower, upper]}, index) => {
            const y = 41 + index * 45;
            const a = x(lower / 1000), b = x(upper / 1000), middle = x(hits / trials);
            return <g key={trials} data-role="binomial-interval-segment">
                <text x="11" y={y + 4} fontSize="13" fontWeight="bold" fill="#233e52">Sample {index === 0 ? 'A' : 'B'}</text>
                <path d={`M${a} ${y - 7}v14m0 -7h${b - a}m0 -7v14`} stroke="#176886" strokeWidth="2.5" fill="none" />
                <circle cx={middle} cy={y} r="4.3" fill="#176886" stroke="white" strokeWidth="1.2" />
            </g>;
        })}
        <text x="289" y="149" textAnchor="middle" fill="#334155" fontSize="12">Success probability</text>
    </svg>;
}
