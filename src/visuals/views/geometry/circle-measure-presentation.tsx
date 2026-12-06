import type {ReactNode} from 'react';
import type {AlgebraicScalar, CircleMeasureRelationProblem} from '../../../types/problems.ts';
import {exactNumericValue} from '../operations/numerical-power-expression-format.tsx';

type Measure = Exclude<CircleMeasureRelationProblem['profile'], 'area-circumference'>;
type MeasuredCircle = CircleMeasureRelationProblem & {profile: Measure};

export const CircleCard = ({title, children}: {title: string; children: ReactNode}) =>
    <main className="w-[760px] max-w-[96vw] space-y-4 rounded-2xl border border-slate-200 bg-white p-6 text-lg text-slate-900">
        <h1 className="text-2xl font-bold">{title}</h1>{children}
    </main>;
const Answer = ({children}: {children: ReactNode}) => <section className="space-y-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-950" data-role="circle-solution">{children}</section>;
const pi = (coefficient: AlgebraicScalar): string => coefficient.denominator === 1 ? `${coefficient.numerator}π` : `(${exactNumericValue(coefficient)})π`;
const dimensionName = (data: CircleMeasureRelationProblem): string => data.dimension === 'radius' ? 'radius' : 'diameter';
const dimensionSymbol = (data: CircleMeasureRelationProblem): string => data.dimension === 'radius' ? 'r' : 'd';
const measureName = (profile: Measure): string => profile === 'area' ? 'area' : 'circumference';
const measureUnit = (profile: Measure): string => profile === 'area' ? 'm²' : 'm';
const measuredValue = (data: MeasuredCircle): string => pi(data.profile === 'area' ? data.areaPiCoefficient : data.circumferencePiCoefficient);
const Formula = ({measure}: {measure: Measure}) => <p className="text-2xl font-semibold" data-role="circle-formula">{measure === 'area' ? 'A = πr²' : 'C = 2πr = πd'}</p>;

function CircleDiagram({dimension, segmentLabel, measure}: {dimension: 'radius' | 'diameter'; segmentLabel: string; measure: Measure}) {
    const area = measure === 'area';
    return <svg viewBox="0 0 360 224" width="360" height="224" className="mx-auto block max-w-full" role="img" aria-label={`${measureName(measure)} of a circle with its ${dimension} marked`}>
        <circle cx="180" cy="112" r="87" fill={area ? '#dbeafe' : '#f8fafc'} stroke={area ? '#1e40af' : '#a21caf'} strokeWidth={area ? 2 : 5} />
        <line x1={dimension === 'radius' ? 180 : 93} y1="112" x2="267" y2="112" stroke="#0f172a" strokeWidth="2" />
        <circle cx="180" cy="112" r="3" fill="#0f172a" />
        <text x={dimension === 'radius' ? 220 : 180} y="98" fill="#0f172a" fontSize="16" textAnchor="middle">{segmentLabel}</text>
    </svg>;
}

export function CircleRecallBody({data, isSolutionView}: {data: MeasuredCircle; isSolutionView: boolean}) {
    const name = measureName(data.profile);
    const known = exactNumericValue(data[data.dimension]);
    return <CircleCard title={`Write the circle ${name} formula`}>
        <p>The diagram shows a circular {data.site}.</p>
        <CircleDiagram dimension={data.dimension} segmentLabel={`${dimensionSymbol(data)} = ${known} m`} measure={data.profile} />
        <p>Without calculating, write a formula for the {name} of any circle. Use <i>r</i> for the radius or <i>d</i> for the diameter, and explain what the letters in your formula mean.</p>
        {isSolutionView && <Answer><Formula measure={data.profile} /><p><i>{data.profile === 'area' ? 'A' : 'C'}</i> stands for {name}. <i>r</i> stands for radius and <i>d</i> for diameter.</p></Answer>}
    </CircleCard>;
}

export function CircleCalculationBody({data, isSolutionView}: {data: MeasuredCircle; isSolutionView: boolean}) {
    const known = exactNumericValue(data[data.dimension]);
    const radius = exactNumericValue(data.radius);
    const name = measureName(data.profile);
    return <CircleCard title={`Calculate a circle’s ${name}`}>
        <p>A circular {data.site} has a {dimensionName(data)} of {known} m. Find its {name}. Write an exact answer in terms of π.</p>
        <CircleDiagram dimension={data.dimension} segmentLabel={`${known} m`} measure={data.profile} />
        {isSolutionView && <Answer><Formula measure={data.profile} />
            {data.dimension === 'diameter' && <p>r = {known} ÷ 2 = {radius} m.</p>}
            <p className="text-xl">{data.profile === 'area' ? `A = π × (${radius})²` : `C = 2 × π × (${radius})`} = <strong>{measuredValue(data)} {measureUnit(data.profile)}</strong>.</p>
        </Answer>}
    </CircleCard>;
}

export function CircleInversionBody({data, isSolutionView}: {data: MeasuredCircle; isSolutionView: boolean}) {
    const area = data.profile === 'area';
    const coefficient = exactNumericValue(area ? data.areaPiCoefficient : data.circumferencePiCoefficient);
    const radius = exactNumericValue(data.radius);
    const name = measureName(data.profile);
    const unknown = dimensionName(data);
    return <CircleCard title={`Find a circle’s ${unknown}`}>
        <p>The {name} of a circular {data.site} is {measuredValue(data)} {measureUnit(data.profile)}. Find its {unknown}.</p>
        <CircleDiagram dimension={data.dimension} segmentLabel={`${dimensionSymbol(data)} = ?`} measure={data.profile} />
        {isSolutionView && <Answer><Formula measure={data.profile} />
            {area ? <><p>Divide both sides of πr² = {measuredValue(data)} by π to obtain r² = {coefficient}.</p><p>Take the positive square root because a radius is a length. r = {radius} m.</p></>
                : <p>Divide both sides of 2πr = {measuredValue(data)} by 2π. r = {coefficient} ÷ 2 = {radius} m.</p>}
            {data.dimension === 'diameter' && <p>Double the radius. d = 2 × {radius} = {exactNumericValue(data.diameter)} m.</p>}
        </Answer>}
    </CircleCard>;
}
