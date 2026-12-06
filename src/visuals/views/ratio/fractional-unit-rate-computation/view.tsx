import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {isUnitRateRelation, ratioMeasure, ratioNumber} from '../ratio-language-presentation.ts';
import {FractionalUnitRateComputationViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'fractional-unit-rate-computation';

export function FractionalUnitRateComputationCore({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const {data} = payload.problem;
    validateProblemData(VIEW_ID, data, ['kind', 'context', 'antecedent', 'consequent', 'unitRate', 'scaleFactor', 'scaled']);
    if (!isUnitRateRelation(data)
        || data.antecedent.value.denominator === 1
        || data.consequent.value.denominator === 1
        || data.scaled.consequent.numerator !== 1
        || data.scaled.consequent.denominator !== 1) {
        throw new ViewValidationError(VIEW_ID, 'Expected two fractional measurements and their equivalent per-one ratio.');
    }

    const {antecedent, consequent, unitRate, scaled} = data;
    const firstAmount = ratioMeasure(antecedent.value, antecedent.unit);
    const secondAmount = ratioMeasure(consequent.value, consequent.unit);
    const firstNumber = ratioNumber(antecedent.value);
    const secondNumber = ratioNumber(consequent.value);
    const perOne = ratioMeasure(scaled.consequent, consequent.unit);

    return <main className="w-[660px] max-w-[100vw] rounded-xl bg-slate-100 p-6 text-lg text-slate-900">
        <h1 className="text-2xl font-bold">Find the unit rate</h1>
        <dl className="mt-4 grid grid-cols-2 gap-3">
            <div className="rounded-lg border border-slate-300 bg-white p-3">
                <dt className="font-medium">{antecedent.name}</dt>
                <dd className="text-xl">{firstAmount}</dd>
            </div>
            <div className="rounded-lg border border-slate-300 bg-white p-3">
                <dt className="font-medium">{consequent.name}</dt>
                <dd className="text-xl">{secondAmount}</dd>
            </div>
        </dl>
        <p className="mt-4">How much of the first quantity corresponds to {perOne} of the second?
            Show the division and give your answer with units.</p>
        {!payload.isSolutionView && <p className="mt-3 text-xl font-medium">
            {firstAmount} : {secondAmount} = ? : {perOne}
        </p>}
        {payload.isSolutionView && <section className="mt-4 space-y-3 rounded-lg border border-emerald-500 bg-white p-4">
            <p>Divide both amounts in the ratio by {secondNumber}.</p>
            <div className="flex items-center gap-2 text-xl">
                <span className="inline-grid text-center tabular-nums" aria-label={`${firstNumber} divided by ${secondNumber}`}>
                    <span className="border-b-2 border-current px-2">{firstNumber}</span>
                    <span>{secondNumber}</span>
                </span>
                <span>= {ratioNumber(unitRate)}</span>
                <span className="ml-4">{secondNumber} ÷ {secondNumber} = {ratioNumber(scaled.consequent)}</span>
            </div>
            <p className="font-semibold">
                {ratioMeasure(scaled.antecedent, antecedent.unit)} of {antecedent.name} for every {perOne} of {consequent.name}.
            </p>
        </section>}
    </main>;
}

export const FractionalUnitRateComputation = withConfig(
    FractionalUnitRateComputationViewSchema, FractionalUnitRateComputationCore
);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (container) {
            if (!root) root = createRoot(container);
            root.render(<FractionalUnitRateComputation payload={payload} />);
        }
    };
}
