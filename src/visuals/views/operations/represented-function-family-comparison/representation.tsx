import {useId} from 'react';
import type {ComparisonRule, ComparisonStudy} from '../../../../types/function-family-comparison-problems.ts';
import type {Representation} from '../paired-function-representations.ts';
import {SquareCoordinateGrid} from '../square-coordinate-grid.tsx';

const signed = (n: number) => String(n).replace('-', '−');
const shift = (n: number) => (n === 0 ? 'x' : '(x ' + (n > 0 ? '−' : '+') + ' ' + Math.abs(n) + ')');
const append = (n: number) => (n === 0 ? '' : (n > 0 ? ' + ' : ' − ') + Math.abs(n));
const familyName: Record<ComparisonRule['family'], string> = {
    quadratic: 'Quadratic function',
    absolute: 'Absolute value function',
    cubic: 'Cubic polynomial',
    linear: 'Linear function',
    exponential: 'Exponential function',
    reciprocal: 'Shifted reciprocal function',
    cosine: 'Sinusoidal function'
};

function Equation({r}: {r: ComparisonRule}) {
    switch (r.family) {
        case 'quadratic':
            return (
                <>
                    −{shift(r.h)}²{append(r.k)}
                </>
            );
        case 'absolute':
            return (
                <>
                    −|x {r.h > 0 ? '−' : '+'} {Math.abs(r.h)}|{append(r.k)}
                </>
            );
        case 'cubic':
            return <>{r.roots.map(z => shift(z)).join(' · ')}</>;
        case 'linear':
            return (
                <>
                    {r.slope === -1 ? '−' : r.slope === 1 ? '' : signed(r.slope)}
                    {shift(r.zero)}
                </>
            );
        case 'exponential':
            return (
                <>
                    {r.base === 0.5 ? '(½)' : '2'}
                    <sup>{shift(r.h)}</sup>
                    {append(r.k)}
                </>
            );
        case 'reciprocal':
            return (
                <>
                    {signed(r.multiplier)} / {shift(r.h)}
                    {append(r.k)}
                </>
            );
        case 'cosine':
            return (
                <>
                    {r.amplitude === 1 ? '' : r.amplitude}cos(2π{shift(r.h)}/{r.period}){append(r.k)}
                </>
            );
    }
}
function verbal(r: ComparisonRule) {
    switch (r.family) {
        case 'quadratic':
            return 'Start with ' + r.k + ' and subtract the square of the distance from the input to ' + r.h + '.';
        case 'absolute':
            return 'Start with ' + r.k + ' and subtract the distance from the input to ' + r.h + '.';
        case 'cubic':
            return (
                'Multiply three differences. For each one, subtract the specified number from the input. The three numbers, in order, are ' +
                r.roots.join(', ') +
                '.'
            );
        case 'linear':
            return (
                'The output is zero at input ' +
                r.zero +
                '. Each extra unit of input ' +
                (r.slope > 0 ? 'adds ' : 'subtracts ') +
                Math.abs(r.slope) +
                (r.slope > 0 ? ' to' : ' from') +
                ' the output.'
            );
        case 'exponential':
            return (
                'At input ' +
                r.h +
                ' the output is ' +
                (r.k + 1) +
                '. Its positive distance above ' +
                r.k +
                ' ' +
                (r.base === 2 ? 'doubles' : 'halves') +
                ' for every additional unit of input.'
            );
        case 'reciprocal':
            return (
                'Subtract ' +
                r.h +
                ' from the input. Divide ' +
                r.multiplier +
                ' by that difference, then add ' +
                r.k +
                '. The input ' +
                r.h +
                ' is excluded.'
            );
        case 'cosine':
            return (
                'The output oscillates sinusoidally. One peak occurs at input ' +
                r.h +
                ', and the very next trough occurs at input ' +
                (r.h + r.period / 2) +
                '.'
            );
    }
}
function tableCondition(r: ComparisonRule) {
    switch (r.family) {
        case 'quadratic':
            return 'This is a quadratic function on all real inputs.';
        case 'absolute':
            return 'This is a vertically inverted absolute value function on all real inputs.';
        case 'cubic':
            return 'Every real zero of this cubic is an integer between −3 and 3, inclusive.';
        case 'linear':
            return 'This is a linear function on all real inputs.';
        case 'exponential':
            return 'This exponential function has a positive multiplier and a constant vertical shift on all real inputs.';
        case 'reciprocal':
            return 'This shifted reciprocal has one excluded input. Points equally far to either side have outputs symmetric about its horizontal asymptote.';
        case 'cosine':
            return 'These rows list consecutive extrema of a nonconstant sinusoid. There are no intervening peaks or troughs.';
    }
}
function Graph({d}: {d: ComparisonStudy}) {
    const clip = useId(),
        [lo, hi, low, high] = d.graph.window,
        r = d.rule;
    return (
        <>
            <p className="mb-1 text-sm">
                {familyName[r.family]}.{' '}
                {r.family === 'cubic'
                    ? 'All real intercepts on the x-axis are shown.'
                    : r.family === 'reciprocal'
                      ? 'Dashed lines mark its asymptotes.'
                      : r.family === 'cosine'
                        ? 'Two consecutive peaks are marked.'
                        : 'This is a window of the full graph.'}
            </p>
            <SquareCoordinateGrid extent={hi}>
                {p => (
                    <>
                        <defs>
                            <clipPath id={clip}>
                                <rect x={p.x(lo)} y={p.y(high)} width={p.x(hi) - p.x(lo)} height={p.y(low) - p.y(high)} />
                            </clipPath>
                        </defs>
                        <g clipPath={'url(#' + clip + ')'}>
                            {r.family === 'reciprocal' && (
                                <g stroke="#b45309" strokeWidth="2.5" strokeDasharray="6 4">
                                    <line x1={p.x(r.h)} x2={p.x(r.h)} y1={p.y(low)} y2={p.y(high)} />
                                    <line x1={p.x(lo)} x2={p.x(hi)} y1={p.y(r.k)} y2={p.y(r.k)} />
                                </g>
                            )}
                            {d.graph.curves.map((curve, i) => (
                                <polyline
                                    key={i}
                                    points={curve.map(a => p.x(a.x) + ',' + p.y(a.y)).join(' ')}
                                    fill="none"
                                    stroke="#1e40af"
                                    strokeWidth="3"
                                />
                            ))}
                            {d.graph.marks.map(a => (
                                <circle key={a.x} cx={p.x(a.x)} cy={p.y(a.y)} r="4.3" fill="#1e40af" />
                            ))}
                        </g>
                    </>
                )}
            </SquareCoordinateGrid>
        </>
    );
}
export function ComparisonRepresentation({d, form, name}: {d: ComparisonStudy; form: Representation; name: string}) {
    switch (form) {
        case 'graph':
            return <Graph d={d} />;
        case 'equation':
            return (
                <p className="text-xl">
                    {name}(x) = <Equation r={d.rule} />
                </p>
            );
        case 'description':
            return <p>{verbal(d.rule)}</p>;
        case 'table':
            return (
                <>
                    <p className="mb-2 text-sm">{tableCondition(d.rule)}</p>
                    <table className="border-collapse bg-white text-center">
                        <thead>
                            <tr>
                                {['x', name + '(x)'].map(t => (
                                    <th key={t} className="border border-slate-400 px-3">
                                        {t}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {d.table.map(p => (
                                <tr key={p.x}>
                                    <td className="border border-slate-300 px-3">{signed(p.x)}</td>
                                    <td className="border border-slate-300 px-3">
                                        {p.y === null ? 'undefined' : signed(p.y)}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </>
            );
    }
}
