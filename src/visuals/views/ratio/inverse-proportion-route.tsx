import type {FixedProductQuantityProblem} from '../../../types/fixed-product-quantity.ts';
import type {AbstractProblem, RenderPayload} from '../../../types/ml-engine.ts';
import {isFixedProductQuantity} from '../../../types/problem-guards/fixed-product-quantity.ts';
import {ViewValidationError} from '../../helpers/validation.ts';
import {percentRationalText} from './percent-quantity-presentation.ts';

export function InverseProportionRoute({payload, model}: {
    payload: RenderPayload<AbstractProblem<FixedProductQuantityProblem>>;
    model: boolean;
}) {
    const {viewId, problem: {data}, isSolutionView} = payload;
    if (!isFixedProductQuantity(data)) throw new ViewValidationError(viewId, 'Expected one fixed route with consistent speed and time pairs.');
    const {originalSpeed, originalTime, newSpeed, newTime, distance} = data;

    return (
        <main className="w-[680px] max-w-full rounded-xl bg-white p-6 font-sans text-slate-900">
            <p className="rounded-lg border border-sky-200 bg-sky-50 px-4 py-3 text-xl leading-relaxed">
                A delivery van covers a route at an average speed of {originalSpeed} km/h in {percentRationalText(originalTime)} hours.
                The van returns along the same route at an average speed of {newSpeed} km/h.
            </p>
            <p className="mt-3 text-lg font-semibold">{model
                ? 'Choose variables and their allowed values. Write a fixed-distance equation and use it to find the return time.'
                : 'What distance stays fixed? Use it to find the time for the return trip.'}</p>
            {isSolutionView && (
                <section className="mt-4 space-y-3 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-lg text-emerald-950" aria-label="Fixed distance and return time">
                    {model && <p>Let <i>v</i> be the average speed in km/h and <i>t</i> the trip time in hours. Both values are positive.</p>}
                    <p data-role="fixed-distance">Fixed distance = {originalSpeed} km/h × {percentRationalText(originalTime)} h = {distance} km.</p>
                    {model && <p data-role="fixed-product-equation"><i>v</i><i>t</i> = {distance}, so <i>t</i> = {distance} ÷ <i>v</i>.</p>}
                    <p className="text-xl font-bold" data-role="new-trip-time">Return time = {distance} km ÷ {newSpeed} km/h = {percentRationalText(newTime)} h.</p>
                </section>
            )}
        </main>
    );
}
