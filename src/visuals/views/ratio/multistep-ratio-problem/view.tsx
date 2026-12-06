import {createRoot} from 'react-dom/client';
import {isMultistepRatioProblem} from '../../../../types/problem-guards/multistep-ratio.ts';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {ratioMeasure, ratioNumber} from '../ratio-language-presentation.ts';
import {MultistepRatioProblemViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'multistep-ratio-problem';

export function MultistepRatioProblemCore({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const {data} = payload.problem;
    validateProblemData(VIEW_ID, data, ['kind', 'unit', 'firstBatchTotal', 'firstBatchUnitPart', 'secondBatchScale', 'ingredients']);
    if (!isMultistepRatioProblem(data)) {
        throw new ViewValidationError(VIEW_ID, 'Expected one two-part mixture and a second batch at the same ratio.');
    }

    const {unit, firstBatchTotal, firstBatchUnitPart, secondBatchScale, ingredients} = data;
    const [first, second] = ingredients;
    const firstAmountPerPart = ratioNumber(firstBatchUnitPart);
    const scale = ratioNumber(secondBatchScale);

    return <main className="w-[720px] max-w-[96vw] rounded-xl border border-slate-200 bg-slate-50 p-6 text-lg text-slate-900">
        <h1 className="text-2xl font-semibold">Mix two batches</h1>
        <p className="mt-4">A recipe uses {first.parts} {first.parts === 1 ? 'part' : 'parts'} of {first.name}
            {' '}for every {second.parts} {second.parts === 1 ? 'part' : 'parts'} of {second.name}.
            The first batch makes {ratioMeasure(firstBatchTotal, unit)}.
            The second batch follows the same recipe and is {scale} times as large as the first.</p>
        <p className="mt-3">How much of each ingredient is needed in each batch? Show your work and include units.</p>
        {payload.isSolutionView && <section className="mt-4 space-y-3 rounded-lg border border-emerald-500 bg-white p-4"
            data-role="multistep-ratio-solution">
            <p>One part of the first batch is {ratioNumber(firstBatchTotal)} ÷ ({first.parts} + {second.parts})
                {' '}= {ratioMeasure(firstBatchUnitPart, unit)}.</p>
            <table className="w-full border-collapse text-left">
                <thead className="bg-slate-100"><tr>
                    <th scope="col" className="border border-slate-300 p-2">Ingredient</th>
                    <th scope="col" className="border border-slate-300 p-2">First batch</th>
                    <th scope="col" className="border border-slate-300 p-2">Second batch</th>
                </tr></thead>
                <tbody>{ingredients.map(ingredient => <tr key={ingredient.name}>
                    <th scope="row" className="border border-slate-300 p-2 font-medium">{ingredient.name}</th>
                    <td className="border border-slate-300 p-2">{ingredient.parts} × {firstAmountPerPart} = {ratioMeasure(ingredient.firstBatchAmount, unit)}</td>
                    <td className="border border-slate-300 p-2">{ratioNumber(ingredient.firstBatchAmount)} × {scale} = {ratioMeasure(ingredient.secondBatchAmount, unit)}</td>
                </tr>)}</tbody>
            </table>
            <p>The ratio of {first.name} to {second.name} stays the same.</p>
            <p className="font-semibold tabular-nums">
                {first.parts} : {second.parts}
                {' = '}{ratioNumber(first.firstBatchAmount)} : {ratioNumber(second.firstBatchAmount)}
                {' = '}{ratioNumber(first.secondBatchAmount)} : {ratioNumber(second.secondBatchAmount)}
            </p>
        </section>}
    </main>;
}

export const MultistepRatioProblem = withConfig(MultistepRatioProblemViewSchema, MultistepRatioProblemCore);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (container) {
            if (!root) root = createRoot(container);
            root.render(<MultistepRatioProblem payload={payload} />);
        }
    };
}
