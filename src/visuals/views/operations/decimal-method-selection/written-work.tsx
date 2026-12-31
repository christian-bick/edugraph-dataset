import {Fragment} from 'react';
import type {DecimalStandardAddSubtractProblem, DecimalStandardMultiplicationProblem} from '../../../../types/problems.ts';

const integerWidth = (numeral: string): number => numeral.split('.')[0]!.length;

export function DecimalColumnWork({data}: {data: DecimalStandardAddSubtractProblem}) {
    const columns = [...data.columns].reverse();
    const addition = data.operation === 'addition';
    const hasRegrouping = columns.some(column => column.regroupOut !== 0);

    function Row({label, values, showPoint = true, role}: {
        label: string;
        values: readonly (number | null)[];
        showPoint?: boolean;
        role: string;
    }) {
        return <div className="flex items-center justify-end text-right" data-role={role}>
            <span className="pr-2 text-sm text-slate-700">{label}</span>
            {columns.map(({placeExponent}, index) => <Fragment key={placeExponent}>
                <span className="w-7 text-center">{values[index]}</span>
                {placeExponent === 0 && <span className="w-3 text-center">{showPoint ? '.' : ''}</span>}
            </Fragment>)}
        </div>;
    }

    return <div className="mx-auto w-fit rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-lg tabular-nums"
        data-role="aligned-column-calculation">
        {hasRegrouping && <Row label={addition ? 'Carries' : 'Regrouped digits'} role="regrouping" showPoint={false}
            values={columns.map(column => addition
                ? (column.regroupIn || null)
                : (column.regroupIn || column.regroupOut) ? column.workingValue : null)} />}
        <Row label="" role="aligned-top" values={columns.map(column => column.placeExponent < integerWidth(data.top.numeral) ? column.topDigit : null)} />
        <Row label={addition ? '+' : '−'} role="aligned-bottom"
            values={columns.map(column => column.placeExponent < integerWidth(data.bottom.numeral) ? column.bottomDigit : null)} />
        <div className="border-t border-slate-700 pt-1 font-bold">
            <Row label="" role="decimal-result" values={columns.map(column => column.placeExponent < integerWidth(data.result.numeral) ? column.resultDigit : null)} />
        </div>
    </div>;
}

export function DecimalCoefficientWork({data}: {data: DecimalStandardMultiplicationProblem}) {
    return <div className="mx-auto w-fit rounded-lg border border-slate-200 bg-white px-3 py-2 text-right font-mono text-lg tracking-wide tabular-nums"
        data-role="coefficient-multiplication">
        <div>{data.multiplicand.coefficient}</div>
        <div>× {data.multiplier.coefficient}</div>
        <div className="border-y border-slate-700 py-1">
            {data.partialRows.map((row, index) => <div data-role="coefficient-partial-product" key={row.shiftPlaces}>
                {index > 0 ? '+ ' : ''}{row.alignedProduct}
            </div>)}
        </div>
        <div className="pt-1 font-bold">{data.unscaledProduct}</div>
    </div>;
}
