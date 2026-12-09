import type {ReactNode} from 'react';
import type {AlgebraicScalar} from '../../../types/problems.ts';
import type {NonlinearQuantityContext, QuadraticRationalContextProblem} from '../../../types/quadratic-rational-context-problems.ts';
import {isQuadraticRationalContext} from '../../../types/problem-guards/quadratic-rational-context.ts';
import {validateProblemData, ViewValidationError} from '../../helpers/validation.ts';
import {PolynomialCard} from './polynomial-operation-display.tsx';

const q = (value: AlgebraicScalar) => value.denominator === 1 ? String(value.numerator) : `${value.numerator}/${value.denominator}`;
const fraction = (numerator: ReactNode, denominator: ReactNode) => <span className="mx-1 inline-flex flex-col items-center align-middle font-serif leading-tight">
    <span className="w-full border-b border-current px-1 text-center">{numerator}</span><span className="px-1">{denominator}</span></span>;

export function NonlinearSituation({context: c}: {context: NonlinearQuantityContext}) {
    switch (c.kind) {
        case 'garden-plots': return <p>A gardener lays out {c.plots} identical rectangular plots. Each plot is {c.extraLength} m longer than it is wide. The gardener records their total planting area in square meters.</p>;
        case 'seating-sections': return <p>A theatre has {c.sections} identical seating sections. Each row has {c.extraSeats} more seats than there are rows in its section. The theatre counts the seats in every section for its total capacity.</p>;
        case 'shared-fee': return <p>Each person pays a base fee of ${c.base}. The group splits an additional charge of ${c.shared} equally among everyone. The fee per person includes both charges before rounding to cents.</p>;
        case 'station-budget': return <p>Each station receives a base budget of ${c.base}. The organizers distribute another ${c.shared} equally among all tasks. Each station has {c.fewerTasks} fewer tasks than there are stations, and receives its tasks’ shares. Budgets are measured in dollars before rounding to cents.</p>;
    }
}

export function NonlinearDomain({data, symbols = false}: {data: QuadraticRationalContextProblem; symbols?: boolean}) {
    const {minimum, maximum, kind} = data.domain;
    return <p>{symbols ? <>For <i>{data.input.symbol}</i>, use </> : <>The {data.input.name} can be </>}
        {kind === 'real' ? 'any real value' : 'any whole number'} from {minimum} to {maximum} {data.input.unit}, inclusive.</p>;
}

export function NonlinearExplicitRule({data, original = false}: {data: QuadraticRationalContextProblem; original?: boolean}) {
    const c = data.context, x = data.input.symbol;
    const rule = c.kind === 'garden-plots' || c.kind === 'seating-sections'
        ? <>{c.kind === 'garden-plots' ? c.plots : c.sections}<i>{x}</i>(<i>{x}</i> + {c.kind === 'garden-plots' ? c.extraLength : c.extraSeats})</>
        : <>{c.base} + {original && c.kind === 'station-budget' ? fraction(<>{c.shared}(<i>{x}</i> − {c.fewerTasks})</>,
            <><i>{x}</i>(<i>{x}</i> − {c.fewerTasks})</>) : fraction(c.shared, <i>{x}</i>)}</>;
    return <span data-role="nonlinear-rule"><i>{data.output.symbol}</i> = {rule}</span>;
}

function ExplainRule({data}: {data: QuadraticRationalContextProblem}) {
    const c = data.context;
    switch (c.kind) {
        case 'garden-plots': return <p>Multiply the width by the length to get one rectangular area, then multiply by {c.plots} plots.</p>;
        case 'seating-sections': return <p>Multiply the rows by the seats per row, then multiply by {c.sections} sections.</p>;
        case 'shared-fee': return <p>Divide the common charge among all participants, then add the base fee per person.</p>;
        case 'station-budget': return <><p>Divide the shared budget by the total number of tasks, then collect one station’s task shares and add its base budget.</p>
            <p className="text-xl"><NonlinearExplicitRule data={data} original/></p>
            <p>The equal task-count factor cancels. Its zero still makes the original allocation undefined.</p></>;
    }
}

export function NonlinearEquationModel({data, solved}: {data: QuadraticRationalContextProblem; solved: boolean}) {
    const id = 'algebra-dependent-equation-model';
    validateProblemData(id, data, ['context', 'input', 'output', 'domain', 'rule', 'example', 'graph']);
    if (!isQuadraticRationalContext(data)) throw new ViewValidationError(id, 'The admissible inputs, contextual rule and exact witnesses must agree.');
    const {input, output, domain, graph, example} = data;
    return <PolynomialCard title="Write a rule for the dependent quantity.">
        <section className="space-y-2 rounded-lg bg-slate-100 p-4"><NonlinearSituation context={data.context}/><NonlinearDomain data={data}/></section>
        <p>Choose and define a letter for each quantity, including its unit. Write the output as an equation in the input for every admissible value and state the restrictions.</p>
        {solved && <section className="space-y-2 rounded-lg border border-emerald-500 bg-emerald-50 p-4 text-emerald-950">
            <p>Let <i>{input.symbol}</i> be the {input.name} ({input.unit}), the independent quantity.
                Let <i>{output.symbol}</i> be the {output.name} ({output.unit}), the dependent quantity.</p>
            <ExplainRule data={data}/>
            <p className="text-2xl"><NonlinearExplicitRule data={data}/></p>
            <NonlinearDomain data={data} symbols/>
            {data.rule.excludedInputs.length > 0 && <p>The original denominators require {data.rule.excludedInputs.map(x => `${input.symbol} ≠ ${x}`).join(', ')}.</p>}
            <p>{domain.kind === 'real' ? <>The output ranges from {q(graph.points[0].y)} to {q(graph.points.at(-1)!.y)} {output.unit}.</>
                : <>The possible outputs are {graph.points.map(p => q(p.y)).join(', ')} {output.unit}, in input order.</>}</p>
            <p>For example, {example.input} {input.unit} gives {q(example.output)} {output.unit}.</p>
        </section>}
    </PolynomialCard>;
}
