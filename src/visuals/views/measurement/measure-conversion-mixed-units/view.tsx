import {createRoot} from 'react-dom/client';
import {formatStandardNumeral} from '../../../../lib/whole-number-notation.ts';
import {splitMixedMeasurement} from '../../../../types/measurement-conversion-mixed.ts';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import type {NumericConversionPair} from '../../../../types/numeric-conversion-pairs.ts';
import {isRecord, isSafeInteger} from '../../../../types/problem-guards/values.ts';
import type {MeasurementConversionExactEquality} from '../../../../types/problems.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {formatConversionHundredths, getNumericConversionUnitPresentation,
    isValidMeasurementConversionValues} from '../measure-conversion-helpers.ts';
import {MeasureConversionMixedUnitsViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const id = 'measure-conversion-mixed-units';
const given = 'space-y-2 rounded-lg bg-slate-100 p-3';
const response = 'rounded-lg border border-dashed border-slate-400 px-3 py-2 font-mono';

function measureForms(equality: MeasurementConversionExactEquality, pair: NumericConversionPair) {
    const {largerUnit, smallerUnit, factor} = pair;
    const total = equality.smallerHundredths;
    const perLarge = 100 * factor;
    // Generic conversion payloads published before this view's worked-data field still replay.
    const mixed = equality.mixedParts === undefined
        ? splitMixedMeasurement(equality.largerHundredths, factor) : equality.mixedParts;
    if (!isRecord(mixed) || !isSafeInteger(mixed.wholeLarger) || mixed.wholeLarger < 0
        || !isSafeInteger(mixed.remainderSmallerHundredths) || mixed.remainderSmallerHundredths < 0
        || mixed.remainderSmallerHundredths >= perLarge || mixed.wholeLarger * perLarge + mixed.remainderSmallerHundredths !== total) {
        throw new ViewValidationError(id, 'The whole units and remainder must agree with the exact conversion equality.');
    }
    const count = formatStandardNumeral(mixed.wholeLarger);
    const remainderText = formatConversionHundredths(mixed.remainderSmallerHundredths, smallerUnit);
    return {
        fullLarge: formatConversionHundredths(equality.largerHundredths, largerUnit),
        fullSmall: formatConversionHundredths(total, smallerUnit),
        count, remainder: remainderText,
        factor: formatConversionHundredths(perLarge, smallerUnit)
    };
}

export function MeasureConversionMixedUnitsCore({payload}: {payload: ViewRenderPayload<typeof id>}) {
    const {data} = payload.problem;
    validateProblemData(id, data, ['pair', 'numericExamples']);
    if (!isValidMeasurementConversionValues(data)) throw new ViewValidationError(id, 'The named pair and both exact conversion equalities must agree.');
    const {pair, numericExamples: {equalities}} = data;
    const [largerAmount, smallerAmount] = equalities[0].smallerHundredths > equalities[1].smallerHundredths
        ? equalities : [equalities[1], equalities[0]] as const;
    const larger = getNumericConversionUnitPresentation(pair.largerUnit);
    const smaller = getNumericConversionUnitPresentation(pair.smallerUnit);
    const first = measureForms(largerAmount, pair), second = measureForms(smallerAmount, pair);
    const firstMixed = `${first.count} ${larger.symbol} ${first.remainder} ${smaller.symbol}`;
    const secondMixed = `${second.count} ${larger.symbol} ${second.remainder} ${smaller.symbol}`;
    return <ExerciseCard title="Write the same measure in different ways">
        <p className="font-semibold">1 {larger.symbol} = {first.factor} {smaller.symbol}</p>
        <section className={given} aria-label="Convert to a mixed measure">
            <p className="font-mono font-semibold" data-role="single-unit-given">
                {first.fullLarge} {larger.symbol} = {first.fullSmall} {smaller.symbol}
            </p>
            <p>Write this amount using whole {larger.plural} and the remaining {smaller.plural}.</p>
            {payload.isSolutionView ? <WorkedAnswer>
                <p>{first.fullSmall} {smaller.symbol} has {first.count} full {first.count === '1' ? 'group' : 'groups'} of {first.factor} {smaller.symbol}, with {first.remainder} {smaller.symbol} left.</p>
                <p className="font-mono font-semibold" data-role="mixed-unit-worked">
                    {first.fullLarge} {larger.symbol} = {first.fullSmall} {smaller.symbol} = {firstMixed}
                </p>
            </WorkedAnswer> : <p className={response} data-role="mixed-unit-response">_____ {larger.symbol} _____ {smaller.symbol}</p>}
        </section>
        <section className={given} aria-label="Convert from a mixed measure">
            <p className="font-mono font-semibold" data-role="mixed-unit-given">{secondMixed}</p>
            <p>Write this amount in {smaller.plural}, then write it using only {larger.plural} with decimal notation.</p>
            {payload.isSolutionView ? <WorkedAnswer>
                <p className="font-mono">({second.count} × {second.factor}) + {second.remainder} = {second.fullSmall} {smaller.symbol}</p>
                <p className="font-mono">{second.fullSmall} ÷ {second.factor} = {second.fullLarge} {larger.symbol}</p>
                <p className="font-mono font-semibold" data-role="single-unit-worked">
                    {secondMixed} = {second.fullSmall} {smaller.symbol} = {second.fullLarge} {larger.symbol}
                </p>
            </WorkedAnswer> : <p className={response} data-role="single-unit-response">_____ {smaller.symbol} = _____ {larger.symbol}</p>}
        </section>
    </ExerciseCard>;
}

export const MeasureConversionMixedUnits = withConfig(MeasureConversionMixedUnitsViewSchema, MeasureConversionMixedUnitsCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<typeof id>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<MeasureConversionMixedUnits payload={payload} />);
};
