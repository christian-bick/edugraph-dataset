import type {ReactNode} from 'react';
import type {CalculusAffineRule, CalculusInterval} from '../../../types/calculus-affine.ts';
import type {RightRectanglePartition} from '../../../types/calculus-refinement-problems.ts';
import type {AlgebraicScalar} from '../../../types/problems.ts';
import {CoordinatePlot} from '../quantitative-display.tsx';
import {signedInteger} from './polynomial-operation-display.tsx';

type Axes = {x: (value: number) => number; y: (value: number) => number};
export const scalarValue = ({numerator, denominator}: AlgebraicScalar) => numerator / denominator;
export const calculusValue = ({numerator, denominator}: AlgebraicScalar) =>
    signedInteger(numerator) + (denominator === 1 ? '' : `/${denominator}`);
const rate = ({slope, intercept}: CalculusAffineRule, x: number) => slope * x + intercept;

export function affineCalculusText({slope, intercept}: CalculusAffineRule, character: string) {
    const term = slope === 1 ? character : slope === -1 ? `−${character}` : `${signedInteger(slope)}${character}`;
    return intercept === 0 ? term : `${term} ${intercept > 0 ? '+' : '−'} ${Math.abs(intercept)}`;
}

export function CalculusLinePlot({rule, interval, xLabel = 'Input x', yLabel = 'Rate f(x)', annotations}: {
    rule: CalculusAffineRule; interval: CalculusInterval; xLabel?: string; yLabel?: string;
    annotations: (axes: Axes) => ReactNode;
}) {
    const endpoints = interval.map(x => ({x, y: rate(rule, x)}));
    return <CoordinatePlot scalePoints={endpoints} line={endpoints} xLabel={xLabel} yLabel={yLabel} annotations={annotations} />;
}

export function Rectangles({partition, start, axes}: {partition: RightRectanglePartition; start: number; axes: Axes}) {
    const {x, y} = axes;
    const width = scalarValue(partition.width);
    return <g aria-label={`${partition.count} signed rectangles sampled at right endpoints`}>
        {partition.heights.map((height, index) => {
            const value = scalarValue(height);
            const left = start + index * width, right = left + width;
            const color = value < 0 ? '#b45309' : '#0f766e';
            return <g key={index} data-role="sample-rectangle">
                <rect x={x(left)} width={x(right) - x(left)} y={Math.min(y(0), y(value))} height={Math.abs(y(value) - y(0))}
                    fill={color} fillOpacity="0.22" stroke={color} strokeWidth="1.25" />
                <circle cx={x(right)} cy={y(value)} r="3" fill={color} />
            </g>;
        })}
    </g>;
}

export function SignedRateFill({rule, from, to, axes, strip = false}: {
    rule: CalculusAffineRule; from: number; to: number; axes: Axes; strip?: boolean;
}) {
    const {x, y} = axes;
    const zero = -rule.intercept / rule.slope;
    const limits = from < zero && zero < to ? [from, zero, to] : [from, to];
    return <g aria-label={strip ? 'Highlighted incremental strip' : 'Signed area under the rate'}>
        {limits.slice(1).map((right, index) => {
            const left = limits[index]!;
            const color = rate(rule, (left + right) / 2) < 0 ? '#b45309' : '#0f766e';
            return <path key={index} d={`M ${x(left)} ${y(0)} L ${x(left)} ${y(rate(rule, left))}
                L ${x(right)} ${y(rate(rule, right))} L ${x(right)} ${y(0)} Z`}
                fill={color} fillOpacity={strip ? 0.53 : 0.2} stroke={strip ? color : undefined} strokeWidth="1.5" />;
        })}
    </g>;
}
