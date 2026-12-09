import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import type {AlgebraCovariationProblem, QuadraticRationalContextProblem} from '../../../../types/problems.ts';
import type {NonlinearQuantityContext} from '../../../../types/quadratic-rational-context-problems.ts';
import {isAlgebraCovariationProblem} from '../../../../types/problem-guards/algebra-covariation.ts';
import {isQuadraticRationalContext} from '../../../../types/problem-guards/quadratic-rational-context.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {CovariationSituation, covariationQuantityName} from '../algebra-covariation-format.tsx';
import {NonlinearDomain, NonlinearSituation} from '../nonlinear-quantity-context.tsx';
import {exactNumericNotation, exactNumericValue} from '../numerical-power-expression-format.tsx';
import {ContextFunctionCalculationStepsViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const viewId = 'context-function-calculation-steps';
type Step = {instruction: string; calculation: string};
const sign = {add: '+', subtract: '−', multiply: '×', divide: '÷'} as const;

function nonlinearInstructions(c: NonlinearQuantityContext): readonly string[] {
    switch (c.kind) {
        case 'garden-plots': return [
            `Add ${c.extraLength} m to the width to find the length of one plot.`,
            'Multiply the width by that length to get the area of one plot.',
            `Multiply the area of one plot by ${c.plots} to get the total planting area.`
        ];
        case 'seating-sections': return [
            `Add ${c.extraSeats} to the number of rows to find the seats in one row.`,
            'Multiply the number of rows by the seats per row to find the seats in one section.',
            `Multiply by ${c.sections} sections to get the total seating capacity.`
        ];
        case 'shared-fee': return [
            `Divide the shared charge of $${c.shared} by the number of people.`,
            `Add the base fee of $${c.base} to that share to get the fee per person.`
        ];
        case 'station-budget': return [
            `Subtract ${c.fewerTasks} from the station count to find the tasks at one station.`,
            'Multiply the station count by the tasks per station to find the total number of tasks.',
            `Divide the shared budget of $${c.shared} by the total number of tasks to get one task’s share.`,
            'Multiply one task’s share by the tasks per station.',
            `Add the base budget of $${c.base} to get the budget per station.`
        ];
    }
}

function nonlinearProcedure(data: QuadraticRationalContextProblem) {
    const instructions = nonlinearInstructions(data.context);
    const steps = data.example.steps.map((s, i) => ({instruction: instructions[i]!,
        calculation: `${exactNumericValue(s.left)} ${sign[s.operation]} ${exactNumericValue(s.right)} = ${exactNumericValue(s.result)}`}));
    return {input: data.input.name, output: data.output.name, argument: `${data.example.input} ${data.input.unit}`,
        result: `${exactNumericValue(data.example.output)} ${data.output.unit}`, steps,
        situation: <NonlinearSituation context={data.context}/>, domain: <NonlinearDomain data={data}/>};
}

function affineProcedure(data: AlgebraCovariationProblem) {
    const input = covariationQuantityName(data.input), output = covariationQuantityName(data.output);
    const example = (data.table.find(row => row.value.input.numerator !== 0) ?? data.table[0]).value;
    const rate = exactNumericNotation(data.equation.slopeNotation), initial = exactNumericNotation(data.equation.interceptNotation);
    const x = exactNumericNotation(example.inputNotation), scaled = exactNumericNotation(example.scaledInputNotation);
    const y = exactNumericNotation(example.outputNotation);
    const steps: Step[] = [{instruction: `Multiply the ${input} by the rate of ${rate} ${data.context.rateUnit.name}.`,
        calculation: `${x} × ${rate} = ${scaled}`}];
    if (data.context.kind !== 'constant-speed') steps.push({instruction: `Add the initial amount of ${initial} ${data.output.unit.name} to get the ${output}.`,
        calculation: `${scaled} + ${initial} = ${y}`});
    const {minimum, maximum, kind} = data.input.domain;
    return {input, output, argument: `${x} ${data.input.unit.name}`, result: `${y} ${data.output.unit.name}`, steps,
        situation: <CovariationSituation data={data}/>,
        domain: <p>The {input} can be {kind === 'real' ? 'any real value' : 'any whole number'} from {exactNumericValue(minimum)} to {exactNumericValue(maximum)} {data.input.unit.name}, inclusive.</p>};
}

export function ContextFunctionCalculationSteps({payload}: {payload: ViewRenderPayload<typeof viewId>}) {
    const data = payload.problem.data;
    validateProblemData(viewId, data, ['kind', 'context', 'input', 'output']);
    if (!isAlgebraCovariationProblem(data) && !isQuadraticRationalContext(data)) {
        throw new ViewValidationError(viewId, 'Expected a contextual rule with a verified domain, input and worked output.');
    }
    const work = data.kind === 'algebra-covariation' ? affineProcedure(data) : nonlinearProcedure(data);
    return <ExerciseCard title="Devise a calculation procedure">
        <section className="space-y-2 rounded-lg bg-slate-100 p-4">{work.situation}{work.domain}</section>
        <p>Describe the steps for finding the <strong>{work.output}</strong> from any admissible <strong>{work.input}</strong>.
            Show how your procedure works for {work.argument}.</p>
        {payload.isSolutionView && <WorkedAnswer>
            <table className="w-full border-collapse text-left">
                <thead><tr className="border-b border-emerald-300"><th scope="col" className="p-2">Procedure for any input</th>
                    <th scope="col" className="p-2">For {work.argument}</th></tr></thead>
                <tbody>{work.steps.map(s => <tr key={s.instruction} className="border-b border-emerald-200 last:border-0">
                    <td className="p-2">{s.instruction}</td><td className="whitespace-nowrap p-2 font-medium">{s.calculation}</td></tr>)}</tbody>
            </table>
            <p>For {work.argument}, the {work.output} is <strong>{work.result}</strong>.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}

const View = withConfig(ContextFunctionCalculationStepsViewSchema, ContextFunctionCalculationSteps);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<typeof viewId>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload}/>);
};
