import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isStandardUnitCategoryProblem} from '../../../../types/problem-guards/standard-unit-category.ts';
import {type StandardUnitId, standardUnitsByCategory} from '../../../../types/standard-unit-categories.ts';
import {getMeasurementUnitPresentation} from '../../../helpers/measurement-conversion.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {type MeasureClassifyUnitsViewConfig, MeasureClassifyUnitsViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'measure-classify-units';

function orderCandidates(units: readonly StandardUnitId[], seed: number): StandardUnitId[] {
    const ordered = [...units];
    let state = seed >>> 0;
    for (let index = ordered.length - 1; index > 0; index--) {
        state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
        const swapIndex = state % (index + 1);
        [ordered[index], ordered[swapIndex]] = [ordered[swapIndex]!, ordered[index]!];
    }
    return ordered;
}

interface CoreProps {
    config: MeasureClassifyUnitsViewConfig;
    payload: ViewRenderPayload<typeof VIEW_ID>;
}

export function MeasureClassifyUnitsCore({payload}: CoreProps) {
    const {problem: {data}, seed, isSolutionView} = payload;
    validateProblemData(VIEW_ID, data, ['kind', 'category', 'value', 'candidateUnits']);
    if (!isStandardUnitCategoryProblem(data)) {
        throw new ViewValidationError(VIEW_ID, 'Expected one quantity and a complete mixed set of standard units.');
    }
    const categoryUnits = new Set<StandardUnitId>(standardUnitsByCategory[data.category]);
    return (
        <main className="w-[660px] max-w-full rounded-2xl bg-white p-8 font-sans text-slate-800">
            <h1 className="text-center text-xl font-bold">Select all units that can fill the blank.</h1>
            <div className="mt-4 flex items-center justify-center gap-2 rounded-xl bg-slate-50 p-4 text-3xl font-semibold" data-role="quantity-equality">
                <span className="capitalize">{data.category}</span>
                <span>=</span>
                <span className="font-mono">{data.value}</span>
                <span className="inline-block w-20 border-b-2 border-slate-600" aria-label="unit blank" />
            </div>
            <ul className="mt-5 grid grid-cols-3 gap-3">
                {orderCandidates(data.candidateUnits, seed).map(unit => {
                    const {plural, symbol} = getMeasurementUnitPresentation(unit);
                    const selected = isSolutionView && categoryUnits.has(unit);
                    return (
                        <li key={unit} data-unit={unit} data-selected={selected || undefined}
                            className={`relative flex min-h-20 flex-col items-center justify-center rounded-xl border-2 px-2 py-3 ${selected
                                ? 'border-emerald-500 bg-emerald-50 text-emerald-900'
                                : 'border-slate-200 text-slate-700'}`}>
                            {selected && <span className="absolute right-2 top-1 font-bold" aria-label="Selected">✓</span>}
                            <span className="font-mono text-2xl font-bold">{symbol}</span>
                            <span className="text-center text-base">{unit === 'cent' ? 'euro cents' : plural}</span>
                        </li>
                    );
                })}
            </ul>
            {isSolutionView && (
                <p className="mt-4 rounded-lg bg-emerald-50 p-3 text-center font-semibold text-emerald-900" data-role="unit-explanation">
                    Each checked unit measures {data.category} and can fill the blank separately.
                </p>
            )}
        </main>
    );
}

export const MeasureClassifyUnits = withConfig(MeasureClassifyUnitsViewSchema, MeasureClassifyUnitsCore);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<MeasureClassifyUnits payload={payload} />);
    };
}
