import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import type {WholeAndFractionQuantityProblem} from '../../../../types/problems.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {type NumbersCountsAndPartsViewConfig, NumbersCountsAndPartsViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'numbers-counts-and-parts';
const numberWords = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
const settings = {
    planting: {people: 'The gardening group', items: 'pots', material: 'water', unit: 'litre', symbol: 'L'},
    decorating: {people: 'The decorating group', items: 'boxes', material: 'ribbon', unit: 'metre', symbol: 'm'},
    baking: {people: 'The baking group', items: 'trays', material: 'flour', unit: 'kilogram', symbol: 'kg'}
} as const satisfies Record<WholeAndFractionQuantityProblem['context'], Record<string, string>>;
const isPositiveDigit = (value: number) => Number.isInteger(value) && value > 0 && value <= 9;

export function NumbersCountsAndPartsCore({payload}: {
    config: NumbersCountsAndPartsViewConfig;
    payload: ViewRenderPayload<typeof VIEW_ID>;
}) {
    const {problem: {data}, isSolutionView} = payload;
    validateProblemData(VIEW_ID, data, ['kind', 'context', 'count', 'usedParts', 'equalParts']);
    const setting = settings[data.context];
    if (data.kind !== 'whole-and-fraction-quantity' || !Object.hasOwn(settings, data.context)
        || ![data.count, data.usedParts, data.equalParts].every(isPositiveDigit) || data.usedParts >= data.equalParts) {
        throw new ViewValidationError(VIEW_ID, 'Expected one whole-number count and a proper fraction of a measured unit.');
    }

    return (
        <main className="w-[680px] max-w-full rounded-xl bg-white p-6 font-sans text-slate-900">
            <p className="rounded-lg border border-sky-200 bg-sky-50 px-4 py-3 text-xl leading-relaxed">
                {setting.people} has {numberWords[data.count]} {setting.items} available. They used {numberWords[data.usedParts]} of the {numberWords[data.equalParts]} equal parts of one {setting.unit} of {setting.material}.
            </p>
            <p className="mt-4 text-lg font-semibold">Write the number of {setting.items} and the amount of {setting.material} used. Use numerals and include a unit with each quantity.</p>
            {isSolutionView && (
                <section className="mt-4 grid grid-cols-2 gap-3" aria-label="Recorded quantities">
                    <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-emerald-950" data-role="written-count">
                        <p className="text-xl font-bold">{data.count} {setting.items}</p>
                        <p className="mt-1">This counts whole objects.</p>
                    </div>
                    <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-emerald-950" data-role="written-quantity">
                        <p className="text-xl font-bold">{data.usedParts}/{data.equalParts} {setting.symbol}</p>
                        <p className="mt-1">This measures {data.usedParts} out of {data.equalParts} equal parts of one {setting.unit}.</p>
                    </div>
                </section>
            )}
        </main>
    );
}

const NumbersCountsAndParts = withConfig(NumbersCountsAndPartsViewSchema, NumbersCountsAndPartsCore);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        root ??= createRoot(container);
        root.render(<NumbersCountsAndParts payload={payload} />);
    };
}
