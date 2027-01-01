import {type BernoulliCountParameters, exactBinomialDistribution, type ExactCountProbability, reduceCountProbability} from '../../../types/binomial-counts.ts';
import {rationalDivisor} from '../../../types/problem-guards/signed-rational.ts';

export const percent = new Intl.NumberFormat('en', {style: 'percent', maximumFractionDigits: 2});
export const decimal = new Intl.NumberFormat('en', {maximumFractionDigits: 3});
const smallPercent = new Intl.NumberFormat('en', {style: 'percent', maximumSignificantDigits: 3});

export function probabilityPercent(value: number): string {
    return (value < 0.001 ? smallPercent : percent).format(value);
}

export function exactFraction(n: number, d: number): string {
    const divisor = Number(rationalDivisor(BigInt(n), BigInt(d)));
    return d === divisor ? String(n / divisor) : `${n / divisor}/${d / divisor}`;
}

export function asDecimal([n, d]: ExactCountProbability): number {
    return Number(n) / Number(d);
}

export function countProbability(value: ExactCountProbability): string {
    return reduceCountProbability(value).join('/');
}

export function SpinSetup({model}: {model: BernoulliCountParameters}) {
    return <p>A spinner has {model.probability[1]} equal sectors, {model.probability[0]} of them teal.
        It is spun {model.trials} times independently. A teal result counts as a success.</p>;
}

export function BinomialMassChart({model, maximum}: {model: BernoulliCountParameters; maximum: number}) {
    const masses = exactBinomialDistribution(model).map(asDecimal);
    const upper = Math.ceil(maximum * 10) / 10;
    const width = 314, left = 44, bottom = 136, barHeight = 110;
    const slot = width / masses.length;
    return <svg viewBox="0 0 380 175" className="block h-auto w-full rounded-md border border-slate-200 bg-white"
        role="img" aria-label="Binomial probability masses by success count" data-role="binomial-mass-chart">
        {[0, upper / 2, upper].map(tick => <g key={tick}>
            <path d={`M${left} ${bottom - tick * barHeight / upper}h${width}`} stroke="#d4dfe8" />
            <text x={left - 6} y={bottom - tick * barHeight / upper + 4} textAnchor="end" fill="#334155" fontSize="10">
                {percent.format(tick)}
            </text>
        </g>)}
        {masses.map((probability, count) => {
            const h = probability * barHeight / upper;
            return <rect key={count} data-count={count}
                x={left + slot * (count + .14)} y={bottom - h} width={slot * .72} height={h}
                fill="#1c6488" />;
        })}
        {masses.map((_, count) => count % Math.ceil(model.trials / 8) === 0 || count === model.trials
            ? <text key={count} x={left + slot * (count + .5)} y={151} textAnchor="middle" fill="#334155" fontSize="10">{count}</text>
            : null)}
        <text x="202" y="168" textAnchor="middle" fill="#334155" fontSize="12">Number of successes</text>
    </svg>;
}
