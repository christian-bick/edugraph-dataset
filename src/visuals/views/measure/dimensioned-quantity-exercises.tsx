import type {ReactNode} from 'react';
import type {DimensionedQuantityModelProblem} from '../../../types/dimensioned-quantity-problems.ts';
import {isDimensionedQuantityModel} from '../../../types/problem-guards/dimensioned-quantity.ts';
import {validateProblemData, ViewValidationError} from '../../helpers/validation.ts';

type Props = {data: DimensionedQuantityModelProblem; answer: boolean};

function checkModel(view: string, data: DimensionedQuantityModelProblem) {
    validateProblemData(view, data, ['kind']);
    if (!isDimensionedQuantityModel(data)) {
        throw new ViewValidationError(view, 'The recorded measurement, conversion, intermediate quantity and cost must agree.');
    }
}

function Exercise({prompt, givens, answer}: {prompt: string; givens: ReactNode; answer: ReactNode}) {
    return <article className="w-[660px] rounded-2xl bg-white p-6 font-sans text-slate-900">
        <h1 className="mb-4 text-2xl font-semibold leading-snug">{prompt}</h1>
        <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-4 text-lg leading-snug">{givens}</div>
        {answer && <div className="mt-4 space-y-2 rounded-xl border border-emerald-500 bg-emerald-50 p-4 text-lg leading-snug text-emerald-900">{answer}</div>}
    </article>;
}

function Formula({children}: {children: ReactNode}) {
    return <p className="font-serif text-3xl italic">{children}</p>;
}

function AreaConversion({data}: {data: Extract<DimensionedQuantityModelProblem, {kind: 'paint-cost'}>}) {
    return data.recordedArea.unit === 'dm²'
        ? <p>{data.recordedArea.value} dm² × (1 m² / {data.recordedUnitsPerModelUnit} dm²) = {data.areaSquareMetres} m².</p>
        : null;
}

function DistanceConversion({data}: {data: Extract<DimensionedQuantityModelProblem, {kind: 'trip-fare'}>}) {
    return data.recordedDistance.unit === 'm'
        ? <p>{data.recordedDistance.value} m × (1 km / {data.recordedUnitsPerModelUnit} m) = {data.distanceKilometres} km.</p>
        : null;
}

export function QuantityUnitChain({data, answer}: Props) {
    checkModel('quantity-unit-chain', data);
    if (data.kind === 'paint-cost') return <Exercise
        prompt="What will it cost to paint the wall?"
        givens={<>
            <p>A wall measures {data.recordedArea.value} {data.recordedArea.unit}. One litre covers {data.coverageSquareMetresPerLitre} m². Paint costs ${data.priceDollarsPerLitre} per litre and is sold in any amount.</p>
            <p>Set up and carry out a calculation that ends in dollars. Show how the units connect your steps.</p>
        </>}
        answer={answer && <>
            <AreaConversion data={data}/>
            <p>{data.areaSquareMetres} m² × (1 L / {data.coverageSquareMetresPerLitre} m²) = {data.paintLitres} L of paint.</p>
            <p>{data.paintLitres} L × (${data.priceDollarsPerLitre} / L) = <strong>${data.costDollars}</strong>.</p>
        </>}/>;

    return <Exercise prompt="What is the fare for this trip?"
        givens={<>
            <p>A taxi travels {data.recordedDistance.value} {data.recordedDistance.unit}. The fare includes a ${data.fixedChargeDollars} starting charge and ${data.rateDollarsPerKilometre} per kilometre.</p>
            <p>Set up and carry out a calculation that ends in dollars. Show how the units connect your steps.</p>
        </>}
        answer={answer && <>
            <DistanceConversion data={data}/>
            <p>{data.distanceKilometres} km × (${data.rateDollarsPerKilometre} / km) = ${data.distanceChargeDollars} for the distance.</p>
            <p>${data.fixedChargeDollars} + ${data.distanceChargeDollars} = <strong>${data.fareDollars}</strong>. Both charges are in dollars.</p>
        </>}/>;
}

export function FormulaUnitAssignment({data, answer}: Props) {
    checkModel('formula-unit-assignment', data);
    if (data.kind === 'paint-cost') return <Exercise
        prompt="Assign units so the paint formula gives the cost in dollars."
        givens={<>
            <Formula>C = p(A / k)</Formula>
            <p>The wall measures {data.recordedArea.value} {data.recordedArea.unit}. Use square metres for its area A. Paint is sold by the litre.</p>
            <p>Choose units for the coverage k and the price p. Give the units of A / k and show any conversion needed for A.</p>
        </>}
        answer={answer && <>
            <AreaConversion data={data}/>
            <p><strong>k in m²/L · p in $/L</strong></p>
            <p>A / k is in m² ÷ (m²/L) = L. Multiplying by p gives ($/L) × L = $.</p>
        </>}/>;

    return <Exercise prompt="Assign units so the taxi formula gives the fare in dollars."
        givens={<>
            <Formula>F = b + rd</Formula>
            <p>The trip log records {data.recordedDistance.value} {data.recordedDistance.unit}. The meter uses kilometres for distance d.</p>
            <p>Choose units for the starting charge b and the distance rate r. Give the unit of rd and show any conversion needed for d.</p>
        </>}
        answer={answer && <>
            <DistanceConversion data={data}/>
            <p><strong>b in $ · r in $/km</strong></p>
            <p>The product rd is in ($/km) × km = $. Both b and rd can now be added in dollars.</p>
        </>}/>;
}

export function FormulaUnitMeaning({data, answer}: Props) {
    checkModel('formula-unit-meaning', data);
    if (data.kind === 'paint-cost') return <Exercise prompt="What do the units in this paint estimate tell you?"
        givens={<>
            <Formula>C = p(A / k)</Formula>
            <p>A wall measures {data.recordedArea.value} {data.recordedArea.unit}. In the formula, A is its area in m², k = {data.coverageSquareMetresPerLitre} m²/L and p = ${data.priceDollarsPerLitre}/L.</p>
            <p>Explain what k means, what A / k measures, and why multiplying by p gives the cost.</p>
        </>}
        answer={answer && <>
            <AreaConversion data={data}/>
            <p>One litre covers {data.coverageSquareMetresPerLitre} m². Dividing the wall area by that coverage gives the <strong>litres of paint needed</strong>.</p>
            <p>Each litre costs ${data.priceDollarsPerLitre}, so litres × dollars per litre gives dollars for the whole wall.</p>
        </>}/>;

    return <Exercise prompt="What do the units in this fare formula tell you?"
        givens={<>
            <Formula>F = b + rd</Formula>
            <p>A trip log shows {data.recordedDistance.value} {data.recordedDistance.unit}. In the formula, d is the distance in km, b = ${data.fixedChargeDollars} and r = ${data.rateDollarsPerKilometre}/km.</p>
            <p>Explain what b and r mean for the rider and why b and rd can be added.</p>
        </>}
        answer={answer && <>
            <DistanceConversion data={data}/>
            <p>The rider pays <strong>${data.fixedChargeDollars} before any distance charge</strong>, then ${data.rateDollarsPerKilometre} for each kilometre traveled.</p>
            <p>In rd the kilometres cancel, leaving dollars for the distance. Adding the fixed charge in dollars gives the total fare.</p>
        </>}/>;
}
