import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {contextualRoundingOptions, isContextualRoundingProblem} from '../../../../types/problem-guards/contextual-rounding.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {ContextualRoundingExercise, fixedPointText, roundingPlaceText, RoundingOptionTable, RoundingPlaceChoices} from '../contextual-rounding-view.tsx';
import {type OperationsRoundingChoiceViewConfig, OperationsRoundingChoiceViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'operations-rounding-choice';

export function OperationsRoundingChoiceCore({payload}: {
    config: OperationsRoundingChoiceViewConfig;
    payload: ViewRenderPayload<typeof VIEW_ID>;
}) {
    const {problem: {data}, isSolutionView} = payload;
    validateProblemData(VIEW_ID, data, ['kind', 'quantity', 'tolerance', 'unitsPerWhole', 'places']);
    if (!isContextualRoundingProblem(data)) {
        throw new ViewValidationError(VIEW_ID, 'Expected one quantity and two rounding places with an achievable error limit.');
    }

    const {quantity, tolerance, unitsPerWhole, places} = data;
    const text = (value: number) => fixedPointText(value, unitsPerWhole);
    const placeText = (value: number) => roundingPlaceText(value, unitsPerWhole);
    const options = contextualRoundingOptions(data);
    const selected = options.findLast(option => option.adequate)!;

    return (
        <ContextualRoundingExercise>
            <div className="space-y-2 rounded-xl bg-slate-100 p-4">
                <h1 className="text-xl font-bold">Round a figure for a report</h1>
                <p>{`Round ${text(quantity)}. The reported figure may differ from the original by at most ${text(tolerance)}.`}</p>
            </div>
            {isSolutionView ? (
                <>
                    <RoundingOptionTable headings={['Rounded quantity', 'Error']} rows={options.map(option => ({
                        place: placeText(option.place),
                        readings: [text(option.roundedQuantity), text(option.error)],
                        adequate: option.adequate,
                        chosen: option.place === selected.place
                    }))} />
                    <p className="rounded-lg bg-emerald-50 p-4 text-lg font-semibold text-emerald-950" data-role="rounded-answer">
                        {`${placeText(selected.place)} is the coarsest place within the limit. Report ${text(selected.roundedQuantity)}.`}
                    </p>
                </>
            ) : (
                <>
                    <p className="text-lg font-semibold">Choose the coarsest place within the limit. What rounded figure should you report?</p>
                    <RoundingPlaceChoices choices={places.map(placeText)} />
                </>
            )}
        </ContextualRoundingExercise>
    );
}

export const OperationsRoundingChoice = withConfig(OperationsRoundingChoiceViewSchema, OperationsRoundingChoiceCore);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<OperationsRoundingChoice payload={payload} />);
    };
}
