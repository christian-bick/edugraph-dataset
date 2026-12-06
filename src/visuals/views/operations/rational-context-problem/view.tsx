import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isRationalProblemCalculationProblem} from '../../../../types/problem-guards/rational-problem-calculation.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {exactNumericNotation} from '../numerical-power-expression-format.tsx';
import {type RationalBinaryCalculation, RationalBinaryExpression, RationalBinaryWork} from '../rational-binary-presentation.tsx';
import {RationalContextProblemViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'rational-context-problem';

function story(data: RationalBinaryCalculation) {
    const temperature = data.context.kind === 'temperature';
    const noun = temperature ? 'temperature' : 'elevation';
    const unit = temperature ? '°C' : 'm';
    const rateUnit = `${unit}/h`;
    const setting = temperature ? 'inside a cooler' : 'of a moving lift, measured from sea level,';
    const [left, right] = data.operands.map(operand => exactNumericNotation(operand.notation).replace(/^-/, '−'));
    const time = data.operands[1].notation.kind === 'fraction' && data.operands[1].value.numerator < data.operands[1].value.denominator
        ? `${right} of an hour` : `${right} ${right === '1' ? 'hour' : 'hours'}`;
    switch (data.operation) {
        case 'addition':
            return {premise: `The ${noun} ${setting} starts at ${left} ${unit} and then rises by ${right} ${unit}.`,
                question: `What is the new ${noun}?`, reasoning: `Add the increase to the initial ${noun}.`, unit};
        case 'subtraction':
            return {premise: `The ${noun} ${setting} starts at ${right} ${unit} and ends at ${left} ${unit}.`,
                question: `What is the signed change in ${noun}?`, reasoning: `Subtract the initial ${noun} from the final ${noun}.`, unit};
        case 'multiplication':
            return {premise: `The ${noun} ${setting} changes at a steady rate of ${left} ${rateUnit} for ${time}.`,
                question: `What is the total signed change in ${noun}?`, reasoning: 'Multiply the hourly rate by the elapsed time.', unit};
        case 'division':
            return {premise: `The ${noun} ${setting} changes by ${left} ${unit} over ${time} at a steady rate.`,
                question: `What is the signed change in ${noun} per hour?`, reasoning: 'Divide the total change by the elapsed time.', unit: rateUnit};
    }
}

export function RationalContextProblemCore({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const {data} = payload.problem;
    validateProblemData(VIEW_ID, data, ['kind', 'profile', 'calculation', 'operation', 'operands', 'layout', 'context']);
    if (!isRationalProblemCalculationProblem(data) || data.profile !== 'binary' || data.operands[1].value.numerator <= 0) {
        throw new ViewValidationError(VIEW_ID, 'Expected a signed measurement calculation with a positive second quantity.');
    }

    const {premise, question, reasoning, unit} = story(data);
    return <main className="w-[720px] max-w-[96vw] rounded-xl border border-slate-200 bg-slate-50 p-6 text-lg text-slate-900">
        <h1 className="text-2xl font-semibold">Solve the measurement problem</h1>
        <p className="mt-4" data-role="rational-story-premise">{premise}</p>
        <p className="mt-3">{question} Give your answer in {unit}.</p>
        {!payload.isSolutionView && data.layout === 'stacked-fraction' && <div className="mt-4 rounded-lg border border-slate-300 bg-white p-3 text-center">
            <p className="mb-2">Use the elapsed time in hours to complete the quotient.</p>
            <span className="text-2xl font-semibold"><RationalBinaryExpression data={data} missingRight /></span>
        </div>}
        {payload.isSolutionView && <section className="mt-4 space-y-3 rounded-lg border border-emerald-500 bg-white p-4">
            <p>{reasoning}{data.operation === 'division' && ' Multiply by the reciprocal of that time.'}</p>
            <RationalBinaryWork data={data} unit={unit} />
        </section>}
    </main>;
}

export const RationalContextProblem = withConfig(RationalContextProblemViewSchema, RationalContextProblemCore);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (container) {
            if (!root) root = createRoot(container);
            root.render(<RationalContextProblem payload={payload} />);
        }
    };
}
