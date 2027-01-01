import {formatStandardNumeral} from '../../../lib/whole-number-notation.ts';
import type {MultiDigitMultiplicationPresentation} from './multiplication-partial-products-presentation.ts';

const AreaModelGrid = ({
    presentation,
    showProducts,
    emphasizeProducts
}: {
    presentation: MultiDigitMultiplicationPresentation;
    showProducts: boolean;
    emphasizeProducts: boolean;
}) => {
    const columnCount = presentation.largestDecomposition.parts.length;

    return (
        <div
            className="grid overflow-hidden rounded-xl border-2 border-indigo-300 bg-white"
            style={{gridTemplateColumns: `132px repeat(${columnCount}, minmax(0, 1fr))`}}
            aria-label={`${presentation.smallestDecomposition.parts.length} by ${columnCount} place-value partial-product area model`}
        >
            <div className="flex min-h-[76px] items-center justify-center border-b-2 border-r-2 border-indigo-300 bg-indigo-700 text-3xl font-bold text-white">
                ×
            </div>
            {presentation.largestDecomposition.parts.map(part => (
                <div key={`column-${part.placeValue}`} className="flex min-h-[76px] flex-col items-center justify-center border-b-2 border-r border-indigo-300 bg-indigo-50 px-2 text-center last:border-r-0">
                    <div className="font-mono text-lg font-bold text-indigo-900">
                        {formatStandardNumeral(part.value)}
                    </div>
                    <div className="text-xs font-semibold uppercase tracking-wide text-indigo-600">
                        {part.digit} {part.placeName}
                    </div>
                </div>
            ))}

            {presentation.smallestDecomposition.parts.map((rowPart, rowIndex) => (
                <div className="contents" key={`row-${rowPart.placeValue}`}>
                    <div className="flex min-h-[112px] flex-col items-center justify-center border-b border-r-2 border-indigo-300 bg-sky-50 px-2 text-center last:border-b-0">
                        <div className="font-mono text-lg font-bold text-sky-900">
                            {formatStandardNumeral(rowPart.value)}
                        </div>
                        <div className="text-xs font-semibold uppercase tracking-wide text-sky-700">
                            {rowPart.digit} {rowPart.placeName}
                        </div>
                    </div>
                    {presentation.largestDecomposition.parts.map((columnPart, columnIndex) => {
                        const partialProduct = presentation.partialProducts[
                            rowIndex * columnCount + columnIndex
                        ]!;
                        return (
                            <div
                                key={`${rowPart.placeValue}-${columnPart.placeValue}`}
                                className={`flex min-h-[112px] items-center justify-center border-b border-r border-indigo-200 px-2 text-center last:border-r-0 ${emphasizeProducts ? 'bg-emerald-50' : 'bg-white'}`}
                            >
                                <div>
                                    <div className={`font-mono text-[0.92rem] font-bold leading-snug ${emphasizeProducts ? 'text-emerald-900' : 'text-slate-700'}`}>
                                        {showProducts
                                            ? partialProduct.solutionEquation
                                            : partialProduct.questionEquation}
                                    </div>
                                    <div className={`mx-auto mt-2 h-1 w-12 rounded-full ${emphasizeProducts ? 'bg-emerald-400' : 'bg-indigo-200'}`} />
                                </div>
                            </div>
                        );
                    })}
                </div>
            ))}
        </div>
    );
};

export function MultiplicationPartialProductModel({presentation, showProducts, emphasizeProducts = showProducts}: {
    presentation: MultiDigitMultiplicationPresentation;
    showProducts: boolean;
    emphasizeProducts?: boolean;
}) {
    return (
        <>
            <div className="mt-5 grid grid-cols-2 gap-4">
                <div className="rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-3">
                    <div className="text-xs font-bold uppercase tracking-wide text-indigo-600">
                        Column factor decomposition
                    </div>
                    <div className="mt-1 font-mono text-[1rem] font-bold text-indigo-950">
                        {presentation.largestDecomposition.equation}
                    </div>
                </div>
                <div className="rounded-xl border border-sky-200 bg-sky-50 px-4 py-3">
                    <div className="text-xs font-bold uppercase tracking-wide text-sky-700">
                        Row factor decomposition
                    </div>
                    <div className="mt-1 font-mono text-[1rem] font-bold text-sky-950">
                        {presentation.smallestDecomposition.equation}
                    </div>
                </div>
            </div>

            <div className="mt-4">
                <AreaModelGrid presentation={presentation} showProducts={showProducts} emphasizeProducts={emphasizeProducts} />
            </div>
        </>
    );
}
