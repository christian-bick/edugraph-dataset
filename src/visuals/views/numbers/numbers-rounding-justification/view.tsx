import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {contextualRoundingOptions, isContextualRoundingProblem} from '../../../../types/problem-guards/contextual-rounding.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {ContextualRoundingExercise, fixedPointText, roundingPlaceText, RoundingOptionTable, RoundingPlaceChoices} from '../../operations/contextual-rounding-view.tsx';
import {NumbersRoundingJustificationViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'numbers-rounding-justification';
const placeNames = new Map<number, string>([[0.01, 'hundredth'], [0.1, 'tenth'], [10, 'ten'], [100, 'hundred']]);

function namedPlace(place: number, scale: number): string {
    const name = placeNames.get(place / scale);
    return name ? `Nearest ${name}` : roundingPlaceText(place, scale);
}

/** A rounded reading states only the decimal places justified by its quantum. */
function roundedText(value: number, place: number, scale: number): string {
    const removed = Math.min(place, scale);
    return fixedPointText(value / removed, scale / removed);
}

export function NumbersRoundingJustificationCore({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const {problem: {data}, isSolutionView} = payload;
    if (!isContextualRoundingProblem(data)) {
        throw new ViewValidationError(VIEW_ID, 'Expected one quantity and two rounding places with an achievable error limit.');
    }
    const {quantity, tolerance, places, unitsPerWhole: scale} = data;
    const text = (value: number) => fixedPointText(value, scale);
    const label = (place: number) => namedPlace(place, scale);
    const options = contextualRoundingOptions(data);
    const selected = options.findLast(option => option.adequate)!;
    const coarser = options.find(option => option.place > selected.place);

    return <ContextualRoundingExercise>
        <div className="space-y-2 rounded-xl bg-slate-100 p-4">
            <h1 className="text-xl font-bold">Round a figure for a report</h1>
            <p>Your report uses a rounded value for {text(quantity)}. Its absolute error may be at most {text(tolerance)}.</p>
        </div>
        {isSolutionView ? <>
            <RoundingOptionTable headings={['Rounded quantity', 'Absolute error']} rows={options.map(option => ({
                place: label(option.place), readings: [roundedText(option.roundedQuantity, option.place, scale), text(option.error)],
                adequate: option.adequate, chosen: option.place === selected.place
            }))} />
            <section className="space-y-2 rounded-lg bg-emerald-50 p-4 text-emerald-950" data-role="rounding-justification">
                <p className="font-semibold">{label(selected.place)} gives {roundedText(selected.roundedQuantity, selected.place, scale)}.</p>
                <p>The absolute error is {text(selected.error)}, which is {selected.error === tolerance ? 'equal to' : 'below'}
                    {' '}the limit of {text(tolerance)}.</p>
                <p>{coarser
                    ? `${label(coarser.place)} has an error of ${text(coarser.error)}, which exceeds the limit.`
                    : `${label(selected.place)} is the coarser of the two offered places.`}</p>
            </section>
        </> : <>
            <p className="font-semibold">Choose the coarsest place that meets the limit. Give the rounded value and use its error to justify your choice.</p>
            <RoundingPlaceChoices choices={places.map(label)} />
        </>}
    </ContextualRoundingExercise>;
}

const NumbersRoundingJustification = withConfig(NumbersRoundingJustificationViewSchema, NumbersRoundingJustificationCore);
let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<NumbersRoundingJustification payload={payload} />);
    };
}
