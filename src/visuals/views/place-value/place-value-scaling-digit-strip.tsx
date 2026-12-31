import type {PlaceValueScalingProblem} from '../../../types/problems.ts';
import {displayPlaceName, PLACE_NAMES} from './place-value-scaling-helpers.ts';

export function PlaceValueScalingDigitStrip({data}: {data: PlaceValueScalingProblem}) {
    return (
        <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 px-5 py-4">
            <div className="text-center text-xs font-bold uppercase tracking-wide text-slate-500">Six-digit numeral</div>
            <div className="mt-3 flex justify-center gap-2">
                {data.digits.map((digit, index) => {
                    const isLeft = index === data.leftPlace.digitIndex;
                    const isRight = index === data.rightPlace.digitIndex;
                    const colors = isLeft
                        ? 'border-indigo-500 bg-indigo-100 text-indigo-950'
                        : isRight
                            ? 'border-amber-500 bg-amber-100 text-amber-950'
                            : 'border-slate-200 bg-white text-slate-800';
                    return (
                        <div className="w-[104px] text-center" key={index}>
                            <div className={`flex h-16 items-center justify-center rounded-xl border-2 font-mono text-3xl font-extrabold ${colors}`}>{digit}</div>
                            <div className="mt-2 text-[11px] font-semibold leading-tight text-slate-500">{displayPlaceName(PLACE_NAMES[index])}</div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
