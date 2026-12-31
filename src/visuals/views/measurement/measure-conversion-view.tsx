import type {ReactNode} from 'react';
import {formatStandardNumeral} from '../../../lib/whole-number-notation.ts';
import {ViewRenderPayload} from '../../../types/ml-engine.ts';
import {isPoweredConversionPair} from '../../../types/numeric-conversion-pairs.ts';
import {
    GenericUnitScaleRelationProblem,
    MeasurementConversionValuesProblem,
    UnitEquivalenceProblem
} from '../../../types/problems.ts';
import {
    formatFactorInstruction,
    formatMeasurement,
    formatMeasurementEquation,
    formatRelativeSizeStatement,
    formatUnitEquivalence,
    getMeasurementUnitPresentation,
    getQuantityName,
    isValidUnitEquivalence,
    MeasurementUnitPresentation
} from '../../helpers/measurement-conversion.ts';
import {validateProblemData, ViewValidationError} from '../../helpers/validation.ts';
import {
    formatConversionHundredths,
    formatConversionMeasurement,
    getNumericConversionUnitPresentation,
    isValidGenericUnitScaleRelation,
    isValidMeasurementConversionValues
} from './measure-conversion-helpers.ts';

const UnitCard = ({unit, role}: {
    unit: MeasurementUnitPresentation;
    role: 'larger' | 'smaller';
}) => (
    <div className={`rounded-xl border-2 px-5 py-4 text-center ${role === 'larger' ? 'border-indigo-300 bg-indigo-50' : 'border-sky-300 bg-sky-50'}`}>
        <div className={`text-xs font-bold uppercase tracking-[0.12em] ${role === 'larger' ? 'text-indigo-600' : 'text-sky-700'}`}>
            {role} unit
        </div>
        <div className={`mt-1 text-xl font-bold ${role === 'larger' ? 'text-indigo-950' : 'text-sky-950'}`}>
            {unit.singular}
        </div>
        <div className="mt-1 text-sm font-semibold text-slate-600">
            {unit.plural} · {unit.symbol}
        </div>
    </div>
);

const UnitPair = ({data}: {
    data: Pick<UnitEquivalenceProblem | MeasurementConversionValuesProblem, 'pair'>;
}) => (
    <div className="grid grid-cols-[1fr_76px_1fr] items-center gap-3">
        <UnitCard
            unit={getNumericConversionUnitPresentation(data.pair.largerUnit)}
            role="larger"
        />
        <div
            className="text-center text-3xl font-bold text-slate-400"
            aria-label="is equivalent to"
        >
            ⇄
        </div>
        <UnitCard
            unit={getNumericConversionUnitPresentation(data.pair.smallerUnit)}
            role="smaller"
        />
    </div>
);

const PartitionRow = ({count, smaller}: {count: number; smaller: boolean}) => (
    <div
        className="flex h-14 w-full overflow-hidden rounded-lg border-2 border-slate-600"
        role="img"
        aria-label={`Equal length partitioned into ${count} ${smaller ? 'small' : 'large'} units`}
    >
        {Array.from({length: count}, (_, index) => (
            <span
                className={`flex-1 border-r border-slate-500 last:border-r-0 ${smaller ? 'bg-sky-100' : 'bg-indigo-100'}`}
                key={index}
            />
        ))}
    </div>
);

const GenericUnitScale = ({data, isSolutionView}: {
    data: GenericUnitScaleRelationProblem;
    isSolutionView: boolean;
}) => {
    const large = formatStandardNumeral(data.largeUnitCount);
    const small = formatStandardNumeral(data.smallUnitCount);
    const factor = formatStandardNumeral(data.unitsPerLarge);
    const solutionEquation = `${large} × ${factor} = ${small}`;
    return (
        <>
            <div className="mt-5 rounded-xl border border-amber-300 bg-amber-50 px-5 py-3 text-center text-base font-bold text-amber-950">
                The same length is {large} large units or {small} small units.
            </div>
            <div className="mt-4 space-y-4 rounded-xl border-2 border-slate-200 bg-slate-50 px-6 py-5">
                <div>
                    <div className="mb-2 flex items-center justify-between text-sm font-bold text-indigo-900">
                        <span>Large units</span><span>{large} units</span>
                    </div>
                    <PartitionRow count={data.largeUnitCount} smaller={false} />
                </div>
                <div>
                    <div className="mb-2 flex items-center justify-between text-sm font-bold text-sky-900">
                        <span>Small units</span><span>{small} units</span>
                    </div>
                    <PartitionRow count={data.smallUnitCount} smaller />
                </div>
            </div>
            <div className={`mt-4 rounded-xl border-2 px-6 py-4 text-center ${isSolutionView ? 'border-emerald-400 bg-emerald-50 text-emerald-950' : 'border-dashed border-slate-300 text-slate-600'}`}>
                {isSolutionView ? (
                    <>
                        <div className="text-lg font-bold">
                            Smaller units need a larger count: {small} &gt; {large}.
                        </div>
                        <div className="mt-2 font-mono text-base font-bold">{solutionEquation}</div>
                        <div className="mt-2 text-sm font-semibold text-emerald-900">
                            Each large unit covers the same length as {factor} small units, so {solutionEquation}.
                        </div>
                    </>
                ) : (
                    <>
                        <div className="font-mono text-base font-bold">{large} × □ = {small}</div>
                        <div className="font-bold">Conclusion: ______ units need a larger count.</div>
                    </>
                )}
            </div>
        </>
    );
};

const RelativeUnitSize = ({data, isSolutionView}: {
    data: UnitEquivalenceProblem;
    isSolutionView: boolean;
}) => {
    const larger = getMeasurementUnitPresentation(data.pair.largerUnit);
    const smaller = getMeasurementUnitPresentation(data.pair.smallerUnit);
    const quantity = getQuantityName(data.pair.quantityKind);
    const equivalent = data.equivalent;
    const exampleEquation = formatMeasurementEquation(
        equivalent.largerValue,
        equivalent.smallerValue,
        data.pair
    );
    const solutionEquation = formatUnitEquivalence(data.pair);
    return (
        <>
            <div className="mt-5 rounded-xl border border-amber-300 bg-amber-50 px-5 py-4 text-center">
                <div className="text-xs font-bold uppercase tracking-[0.12em] text-amber-700">
                    Common-quantity evidence
                </div>
                <div className="mt-1 font-mono text-xl font-bold text-amber-950">
                    {exampleEquation}
                </div>
                <div className="mt-1 text-sm font-semibold text-amber-800">
                    Use this equivalent pair to derive the one-unit scale factor.
                </div>
            </div>
            <div className={`mt-4 rounded-xl border-2 px-6 py-4 text-center ${isSolutionView ? 'border-emerald-400 bg-emerald-50' : 'border-dashed border-slate-300 bg-white'}`}>
                <div className={`font-mono text-2xl font-bold ${isSolutionView ? 'text-emerald-950' : 'text-slate-800'}`}>
                    {isSolutionView
                        ? solutionEquation
                        : `1 ${larger.singular} = ? ${smaller.plural}`}
                </div>
                {isSolutionView ? (
                    <div className="mt-3 grid grid-cols-2 gap-3 text-sm font-semibold">
                        <div className="rounded-lg bg-white/80 px-4 py-3 text-indigo-900">
                            {formatFactorInstruction(data.pair)}
                        </div>
                        <div className="rounded-lg bg-white/80 px-4 py-3 text-sky-900">
                            {formatRelativeSizeStatement(data.pair)}
                        </div>
                    </div>
                ) : (
                    <div
                        className="mx-auto mt-3 h-9 w-28 rounded-lg border-2 border-dashed border-indigo-300 bg-indigo-50"
                        aria-label="Unresolved one-unit scale factor"
                    />
                )}
            </div>
            {isSolutionView ? (
                <div className="mt-4 rounded-xl border border-emerald-300 bg-emerald-50 px-5 py-4 text-center text-emerald-950">
                    <div className="font-bold">
                        {exampleEquation} names the same {quantity} with a smaller count of {larger.plural} and a larger count of {smaller.plural}.
                    </div>
                    <div className="mt-2 text-sm font-semibold leading-relaxed text-emerald-900">
                        {exampleEquation} represents the same {quantity}. Dividing both counts by {formatStandardNumeral(equivalent.largerValue)} gives {solutionEquation}. {formatRelativeSizeStatement(data.pair)}
                    </div>
                </div>
            ) : null}
        </>
    );
};

const LargerToSmaller = ({data, isSolutionView}: {
    data: UnitEquivalenceProblem;
    isSolutionView: boolean;
}) => {
    const larger = getMeasurementUnitPresentation(data.pair.largerUnit);
    const smaller = getMeasurementUnitPresentation(data.pair.smallerUnit);
    const equivalent = data.equivalent;
    const source = formatMeasurement(equivalent.largerValue, data.pair.largerUnit);
    const converted = formatMeasurement(equivalent.smallerValue, data.pair.smallerUnit);
    const sourceText = formatStandardNumeral(equivalent.largerValue);
    const factorText = formatStandardNumeral(data.pair.factor);
    const convertedText = formatStandardNumeral(equivalent.smallerValue);
    const solutionEquation = `${sourceText} × ${factorText} = ${convertedText}`;
    const measurementEquation = `${source} = ${converted}`;
    return (
        <>
            <div className="mt-5 rounded-xl border border-indigo-300 bg-indigo-50 px-5 py-4 text-center">
                <div className="text-xs font-bold uppercase tracking-[0.12em] text-indigo-700">
                    Given unit relation
                </div>
                <div className="mt-1 font-mono text-lg font-bold text-indigo-950">
                    {formatUnitEquivalence(data.pair)}
                </div>
                <div className="mt-1 text-sm font-semibold text-indigo-800">
                    {formatFactorInstruction(data.pair)}
                </div>
            </div>
            <div className="mt-4 grid grid-cols-[1fr_110px_1fr] items-stretch gap-3">
                <div className="rounded-xl border-2 border-indigo-300 bg-indigo-50 px-4 py-4 text-center">
                    <div className="text-xs font-bold uppercase tracking-wide text-indigo-600">Source measure</div>
                    <div className="mt-1 font-mono text-2xl font-bold text-indigo-950">
                        {sourceText} {larger.symbol}
                    </div>
                </div>
                <div className="flex flex-col items-center justify-center rounded-xl bg-slate-100 px-2 text-center">
                    <div className="text-xs font-bold uppercase tracking-wide text-slate-500">Multiply by</div>
                    <div className="font-mono text-xl font-bold text-slate-800">× {factorText}</div>
                </div>
                <div className={`rounded-xl border-2 px-4 py-4 text-center ${isSolutionView ? 'border-emerald-400 bg-emerald-50' : 'border-dashed border-sky-300 bg-sky-50'}`}>
                    <div className={`text-xs font-bold uppercase tracking-wide ${isSolutionView ? 'text-emerald-700' : 'text-sky-700'}`}>Smaller-unit measure</div>
                    <div className={`mt-1 font-mono text-2xl font-bold ${isSolutionView ? 'text-emerald-950' : 'text-sky-900'}`}>
                        {isSolutionView ? `${convertedText} ${smaller.symbol}` : `? ${smaller.symbol}`}
                    </div>
                </div>
            </div>
            <div className={`mt-4 rounded-xl border-2 px-6 py-4 text-center ${isSolutionView ? 'border-emerald-400 bg-emerald-50' : 'border-dashed border-slate-300 bg-white'}`}>
                <div className={`font-mono text-2xl font-bold ${isSolutionView ? 'text-emerald-950' : 'text-slate-800'}`}>
                    {isSolutionView ? solutionEquation : `${sourceText} × ${factorText} = ?`}
                </div>
                {isSolutionView ? (
                    <>
                        <div className="mt-2 font-mono text-base font-bold text-emerald-900">
                            {measurementEquation}
                        </div>
                        <div className="mt-2 font-bold text-emerald-950">
                            {source} is equivalent to {converted}.
                        </div>
                        <div className="mt-2 text-sm font-semibold leading-relaxed text-emerald-900">
                            Since {formatUnitEquivalence(data.pair)}, multiply {sourceText} by {factorText}. {solutionEquation}, so {measurementEquation}.
                        </div>
                    </>
                ) : null}
            </div>
        </>
    );
};

const BidirectionalConversions = ({data, isSolutionView}: {
    data: MeasurementConversionValuesProblem;
    isSolutionView: boolean;
}) => {
    const pair = data.pair;
    const powered = isPoweredConversionPair(pair);
    const currency = pair.id === 'euro-cent';
    const larger = getNumericConversionUnitPresentation(pair.largerUnit);
    const smaller = getNumericConversionUnitPresentation(pair.smallerUnit);
    const factor = formatStandardNumeral(pair.factor);
    const displayedFactor = powered && !isSolutionView ? '?' : factor;
    const [forward, reverse] = data.numericExamples.equalities;
    const rows = [
        {
            label: 'Larger to smaller',
            sourceHundredths: forward.largerHundredths,
            resultHundredths: forward.smallerHundredths,
            sourceUnit: data.pair.largerUnit,
            resultUnit: data.pair.smallerUnit,
            sourceSymbol: larger.symbol,
            resultSymbol: smaller.symbol,
            operation: '×'
        },
        {
            label: 'Smaller to larger',
            sourceHundredths: reverse.smallerHundredths,
            resultHundredths: reverse.largerHundredths,
            sourceUnit: data.pair.smallerUnit,
            resultUnit: data.pair.largerUnit,
            sourceSymbol: smaller.symbol,
            resultSymbol: larger.symbol,
            operation: '÷'
        }
    ] as const;

    return (
        <>
            <div className="mt-5 rounded-xl border border-indigo-300 bg-indigo-50 px-5 py-3 text-center">
                <div className="text-xs font-bold uppercase tracking-[0.12em] text-indigo-700">
                    {powered ? 'Given length relation' : 'Given unit relation'}
                </div>
                <div className="mt-1 font-mono text-lg font-bold text-indigo-950">
                    {powered ? `1 m = ${pair.linearFactor} cm` : formatUnitEquivalence(pair)}
                </div>
                {powered && <div className="mt-2 font-mono text-lg font-bold text-indigo-950" data-role="powered-unit-factor">
                    1 {larger.symbol} = ({pair.linearFactor} cm)<sup>{pair.dimension}</sup>
                    {isSolutionView && ` = (${Array.from({length: pair.dimension}, () => pair.linearFactor).join(' × ')}) ${smaller.symbol} = ${factor} ${smaller.symbol}`}
                </div>}
            </div>
            <div className="mt-4 space-y-3">
                {rows.map((row, index) => {
                    const source = formatConversionHundredths(row.sourceHundredths, row.sourceUnit);
                    const result = formatConversionHundredths(row.resultHundredths, row.resultUnit);
                    const equality = `${formatConversionMeasurement(row.sourceHundredths, row.sourceUnit)} = ${formatConversionMeasurement(row.resultHundredths, row.resultUnit)}`;
                    return (
                        <div className="rounded-xl border-2 border-slate-200 bg-white px-4 py-3" key={row.label}>
                            <div className="text-xs font-bold uppercase tracking-wide text-slate-600">
                                {index + 1}. {row.label}
                            </div>
                            <div className="mt-2 grid grid-cols-[1fr_106px_1fr] items-stretch gap-3">
                                <div className="rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-2 text-center">
                                    <div className="text-xs font-semibold text-indigo-700">{currency ? 'Given price' : 'Given measure'}</div>
                                    <div className="font-mono text-xl font-bold text-indigo-950">{source} {row.sourceSymbol}</div>
                                </div>
                                <div className="flex items-center justify-center rounded-lg bg-slate-100 font-mono text-lg font-bold text-slate-800">
                                    {row.operation} {displayedFactor}
                                </div>
                                <div className={`rounded-lg border px-3 py-2 text-center ${isSolutionView ? 'border-emerald-400 bg-emerald-50' : 'border-dashed border-sky-300 bg-sky-50'}`}>
                                    <div className={`text-xs font-semibold ${isSolutionView ? 'text-emerald-700' : 'text-sky-700'}`}>
                                        {currency ? 'Converted price' : 'Converted measure'}
                                    </div>
                                    <div className={`font-mono text-xl font-bold ${isSolutionView ? 'text-emerald-950' : 'text-sky-900'}`}>
                                        {isSolutionView ? result : '?'} {row.resultSymbol}
                                    </div>
                                </div>
                            </div>
                            <div className={`mt-2 text-center font-mono text-base font-bold ${isSolutionView ? 'text-emerald-900' : 'text-slate-700'}`}>
                                {source} {row.operation} {displayedFactor} = {isSolutionView ? result : '?'}
                            </div>
                            {isSolutionView ? (
                                <div className="mt-1 text-center text-sm font-semibold text-emerald-800">{equality}</div>
                            ) : null}
                        </div>
                    );
                })}
            </div>
            {isSolutionView ? (
                <div className="mt-3 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-2 text-center text-sm font-semibold text-emerald-950">
                    Multiply by {factor} to count smaller units; divide by {factor} to count larger units.
                </div>
            ) : null}
        </>
    );
};

const ConversionFrame = ({title, prompt, children}: {
    title: string;
    prompt: string;
    children: ReactNode;
}) => (
    <div className="w-[860px] rounded-2xl bg-white p-7 font-sans shadow-[0_10px_32px_rgba(15,23,42,0.08)]">
        <div className="text-center">
            <div className="text-sm font-bold uppercase tracking-[0.16em] text-indigo-700">{title}</div>
            <div className="mt-1 text-xl font-bold text-slate-800">{prompt}</div>
        </div>
        {children}
    </div>
);

export const MeasureConversionDerivationView = ({payload}: {
    payload: ViewRenderPayload<'measure-conversion-derivation'>;
}) => {
    const viewId = 'measure-conversion-derivation';
    const data = payload.problem.data;
    validateProblemData(viewId, data, []);
    if (!('pair' in data)) {
        validateProblemData(viewId, data, ['largeUnitCount', 'smallUnitCount', 'unitsPerLarge']);
        if (!isValidGenericUnitScaleRelation(data)) {
            throw new ViewValidationError(viewId, 'The unit counts and scale factor must agree.');
        }
        return (
            <ConversionFrame title="Derive a unit-size relation"
                prompt={payload.isSolutionView
                    ? 'The same length is measured with large units and small units. Which unit size needs more units?'
                    : 'Find the scale factor from large-unit counts to small-unit counts, and explain which unit size needs more units.'}>
                <GenericUnitScale data={data} isSolutionView={payload.isSolutionView} />
            </ConversionFrame>
        );
    }
    validateProblemData(viewId, data, ['kind', 'pair', 'equivalent']);
    if (!isValidUnitEquivalence(data)) {
        throw new ViewValidationError(viewId, 'The unit pair, scale factor, and equivalent quantities must agree.');
    }
    const prompt = `Use the equivalent ${getQuantityName(data.pair.quantityKind)} to determine how many ${getMeasurementUnitPresentation(data.pair.smallerUnit).plural} equal 1 ${getMeasurementUnitPresentation(data.pair.largerUnit).singular}.`;
    const title = data.pair.quantityKind === 'currency' ? 'Derive a denomination relation' : 'Derive a unit-size relation';
    return (
        <ConversionFrame title={title} prompt={prompt}>
            <div className="mt-5"><UnitPair data={data} /></div>
            <RelativeUnitSize data={data} isSolutionView={payload.isSolutionView} />
        </ConversionFrame>
    );
};

export const MeasureConversionToSmallerView = ({payload}: {
    payload: ViewRenderPayload<'measure-conversion-to-smaller'>;
}) => {
    const viewId = 'measure-conversion-to-smaller';
    const data = payload.problem.data;
    validateProblemData(viewId, data, ['kind', 'pair', 'equivalent']);
    if (!isValidUnitEquivalence(data)) {
        throw new ViewValidationError(viewId, 'The unit pair, scale factor, and equivalent quantities must agree.');
    }
    const prompt = `Convert ${formatMeasurement(data.equivalent.largerValue, data.pair.largerUnit)} to ${getMeasurementUnitPresentation(data.pair.smallerUnit).plural}.`;
    return (
        <ConversionFrame title="Convert to a smaller unit" prompt={prompt}>
            <div className="mt-5"><UnitPair data={data} /></div>
            <LargerToSmaller data={data} isSolutionView={payload.isSolutionView} />
        </ConversionFrame>
    );
};

export const MeasureConversionBidirectionalView = ({payload}: {
    payload: ViewRenderPayload<'measure-conversion-bidirectional'>;
}) => {
    const viewId = 'measure-conversion-bidirectional';
    const data = payload.problem.data;
    validateProblemData(viewId, data, ['pair', 'numericExamples']);
    if (!isValidMeasurementConversionValues(data)) {
        throw new ViewValidationError(viewId, 'The unit pair, scale factor, and numeric equalities must agree.');
    }
    const currency = data.pair.id === 'euro-cent';
    const powered = isPoweredConversionPair(data.pair);
    return (
        <ConversionFrame title={currency ? 'Convert between euros and cents' : 'Convert in both directions'}
            prompt={currency ? 'Write each price in the other denomination.'
                : powered ? 'Use the length relation to find the factor. Convert both measurements.'
                    : 'Convert one measure to smaller units and another measure to larger units.'}>
            <div className="mt-5"><UnitPair data={data} /></div>
            <BidirectionalConversions data={data} isSolutionView={payload.isSolutionView} />
        </ConversionFrame>
    );
};
