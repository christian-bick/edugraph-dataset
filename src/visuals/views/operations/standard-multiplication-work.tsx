import type {StandardMultiplicationProblem} from '../../../types/problems.ts';
import {digitAt, partialRowDigits, PLACE_NAMES, workColumnCount} from './standard-multiplication-helpers.ts';

function AnswerCell({value, blank, highlight = false}: {value: number | null; blank: boolean; highlight?: boolean}) {
    return <div className={`flex h-11 items-center justify-center font-mono text-2xl font-bold ${highlight ? 'text-emerald-900' : 'text-slate-900'}`}>
        {blank
            ? <span aria-label="Unresolved digit" className="h-8 w-8 rounded border-2 border-dashed border-slate-300 bg-white" />
            : value}
    </div>;
}

function CarryCell({value, blank}: {value: number | null; blank: boolean}) {
    return <div className="flex h-7 items-center justify-center font-mono text-sm font-bold text-amber-900">
        {blank
            ? <span aria-label="Unresolved carry" className="h-5 w-5 rounded border border-dashed border-amber-300 bg-white" />
            : value}
    </div>;
}

export function AlgorithmWork({data, isSolutionView, neutralTotal = false}: {
    data: StandardMultiplicationProblem;
    isSolutionView: boolean;
    neutralTotal?: boolean;
}) {
    const width = workColumnCount(data);
    const multiplierDigits = String(data.multiplier).length;
    const multiplicandDigits = String(data.multiplicand).length;
    const places = Array.from({length: width}, (_, leftIndex) => width - leftIndex - 1);
    const gridStyle = {gridTemplateColumns: `144px repeat(${width}, 44px)`};

    return <div className="mx-auto w-fit rounded-2xl border-2 border-slate-200 bg-slate-50 px-5 py-4">
        <div className="grid" style={gridStyle}>
            <div className="self-center pr-4 text-right text-xs font-bold uppercase tracking-wide text-slate-500">Multiplicand</div>
            {places.map(place => <AnswerCell key={`top-${place}`}
                value={place < multiplicandDigits ? digitAt(data.multiplicand, place) : null} blank={false} />)}
            <div className="self-center pr-4 text-right text-2xl font-bold text-indigo-700">×</div>
            {places.map(place => <AnswerCell key={`bottom-${place}`}
                value={place < multiplierDigits ? digitAt(data.multiplier, place) : null} blank={false} />)}
            <div className="col-start-2 my-2 border-t-[3px] border-slate-800" style={{gridColumn: `2 / span ${width}`}} />

            {data.partialRows.map((row, rowIndex) => {
                const digits = partialRowDigits(data, rowIndex);
                const name = PLACE_NAMES[row.shiftPlaces];
                return <div key={`pass-${rowIndex}`} className="contents">
                    <div className="self-center pr-4 text-right text-xs font-bold text-amber-800">Carry for ×{row.multiplierDigit}</div>
                    {places.map(place => {
                        const stepIndex = place - row.shiftPlaces;
                        const canCarry = stepIndex > 0 && stepIndex < multiplicandDigits;
                        const carry = canCarry ? row.columns[stepIndex]!.carryIn : 0;
                        return <CarryCell key={`carry-${rowIndex}-${place}`}
                            value={isSolutionView && carry > 0 ? carry : null}
                            blank={!isSolutionView && carry > 0} />;
                    })}
                    <div className="self-center pr-4 text-right text-xs font-bold text-indigo-800">
                        {rowIndex > 0 && <span className="mr-1 text-lg">+</span>}{name} × {row.multiplierDigit}
                    </div>
                    {digits.map((digit, leftIndex) => {
                        const place = width - leftIndex - 1;
                        const isShiftZero = place < row.shiftPlaces;
                        return <AnswerCell key={`partial-${rowIndex}-${place}`}
                            value={digit} blank={!isSolutionView && digit !== null && !isShiftZero} />;
                    })}
                </div>;
            })}

            <div className="col-start-2 my-2 border-t-[3px] border-slate-800" style={{gridColumn: `2 / span ${width}`}} />
            <div className="self-center pr-4 text-right text-xs font-bold text-amber-800">Sum carries</div>
            {places.map(place => {
                const carry = place < data.sumColumns.length ? data.sumColumns[place]!.carryIn : null;
                return <CarryCell key={`sum-carry-${place}`}
                    value={isSolutionView && carry !== null && carry > 0 ? carry : null}
                    blank={!isSolutionView && carry !== null && carry > 0} />;
            })}
            <div className={`self-center pr-4 text-right text-sm font-bold ${neutralTotal ? 'text-slate-800' : 'text-emerald-800'}`}>Total</div>
            {places.map(place => <AnswerCell key={`total-${place}`}
                value={isSolutionView && place < String(data.product).length ? digitAt(data.product, place) : null}
                blank={!isSolutionView && place < String(data.product).length} highlight={isSolutionView && !neutralTotal} />)}
        </div>
    </div>;
}
