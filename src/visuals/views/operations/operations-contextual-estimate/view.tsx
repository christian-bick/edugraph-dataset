import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {contextualEstimateOptions, isContextualRoundingEstimateProblem, solveContextualEstimate} from '../../../../types/problem-guards/contextual-rounding.ts';
import type {ArithmeticOperation} from '../../../../types/problems.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {ContextualRoundingExercise, roundingPlaceText, RoundingOptionTable, RoundingPlaceChoices} from '../contextual-rounding-view.tsx';
import {formatNumericalExpression} from '../operations-numerical-expression-helpers.ts';
import {type OperationsContextualEstimateViewConfig, OperationsContextualEstimateViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'operations-contextual-estimate';

const supplyScenarios = {
    addition: {
        describe: (left, right) => `Two deliveries brought ${left} boxes and ${right} boxes.`,
        goalUnit: 'boxes'
    },
    subtraction: {
        describe: (left, right) => `There are ${left} boxes in stock. Of those, ${right} have been reserved.`,
        goalUnit: 'boxes left'
    },
    multiplication: {
        describe: (left, right) => `Each of ${left} boxes holds ${right} items.`,
        goalUnit: 'items in all'
    },
    division: {
        describe: (left, right) => `Share ${left} items equally among ${right} boxes.`,
        goalUnit: 'items per box'
    }
} satisfies Record<ArithmeticOperation, {describe: (left: number, right: number) => string; goalUnit: string}>;

function calculation(operation: ArithmeticOperation, [left, right]: readonly [number, number]): string {
    return formatNumericalExpression({
        kind: 'operation', operation, left: {kind: 'number', value: left}, right: {kind: 'number', value: right}
    }, 0);
}

const placeText = (place: number) => roundingPlaceText(place, 1);

export function OperationsContextualEstimateCore({payload}: {
    config: OperationsContextualEstimateViewConfig;
    payload: ViewRenderPayload<typeof VIEW_ID>;
}) {
    const {problem: {data}, isSolutionView} = payload;
    validateProblemData(VIEW_ID, data, ['kind', 'operation', 'operands', 'tolerance', 'places', 'threshold']);
    if (!isContextualRoundingEstimateProblem(data)) {
        throw new ViewValidationError(VIEW_ID, 'Expected two inputs with an achievable rounding limit and a reliable threshold decision.');
    }

    const {operation, operands, tolerance, places, threshold} = data;
    const scenario = supplyScenarios[operation];
    const options = contextualEstimateOptions(data);
    const selected = solveContextualEstimate(data)!;

    return (
        <ContextualRoundingExercise>
            <section className="space-y-2 rounded-xl bg-slate-100 p-4">
                <h1 className="text-xl font-bold">Estimate for a supply plan</h1>
                <p>{`${scenario.describe(...operands)} The plan needs at least ${threshold} ${scenario.goalUnit}.`}</p>
                <p className="font-mono text-2xl font-bold" data-role="original-calculation">{calculation(operation, operands)}</p>
                <p>{`Each input may change by at most ${tolerance} when you round.`}</p>
            </section>
            {isSolutionView ? (
                <>
                    <RoundingOptionTable headings={['First rounded input', 'Second rounded input']} rows={options.map(option => ({
                        place: placeText(option.place),
                        readings: option.roundedOperands.map((rounded, index) => `${rounded} (error ${option.errors[index]})`),
                        adequate: option.adequate,
                        chosen: option.place === selected.place
                    }))} />
                    <section className="space-y-2 rounded-lg bg-emerald-50 p-4 text-emerald-950">
                        <p>{`${placeText(selected.place)} is the coarsest place within the limit for both inputs.`}</p>
                        <p className="font-mono text-xl font-bold" data-role="estimate-calculation">
                            {`${calculation(operation, selected.roundedOperands)} = ${selected.estimate}`}
                        </p>
                        <p className="font-semibold" data-role="estimate-decision">
                            {selected.meetsThreshold ? 'The estimate reaches the goal.' : 'The estimate falls short of the goal.'}
                        </p>
                    </section>
                </>
            ) : (
                <>
                    <p className="text-lg font-semibold">Choose the coarsest place that keeps both inputs within the limit. Use those rounded inputs to estimate. Does the estimate reach the goal?</p>
                    <RoundingPlaceChoices choices={places.map(placeText)} />
                </>
            )}
        </ContextualRoundingExercise>
    );
}

export const OperationsContextualEstimate = withConfig(OperationsContextualEstimateViewSchema, OperationsContextualEstimateCore);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<OperationsContextualEstimate payload={payload} />);
    };
}
