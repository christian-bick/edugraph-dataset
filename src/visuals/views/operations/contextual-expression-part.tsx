import type {ContextualExpressionPartProblem, ExpressionPartScenario} from '../../../types/contextual-algebra-expression-problems.ts';
import {isContextualExpressionPart} from '../../../types/problem-guards/contextual-expression-part.ts';
import {validateProblemData, ViewValidationError} from '../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../quantitative-display.tsx';
import {AlgebraExpression, algebraNode} from './algebra-expression-format.tsx';

function QuantityExpression({data, mark, partOnly = false}: {data: ContextualExpressionPartProblem; mark: boolean; partOnly?: boolean}) {
    const {expression, symbols, part} = data;
    if (expression.kind === 'ordinary') {
        return <AlgebraExpression node={partOnly ? algebraNode(expression.root, part.nodeId) : expression.root}
            symbols={symbols} markedId={mark ? part.nodeId : undefined}/>;
    }
    return <>{!partOnly && <><AlgebraExpression node={expression.scale} symbols={symbols}/>{' × '}</>}
        <span data-algebra-id={expression.power.id} className={mark ? 'rounded bg-amber-100 px-0.5 ring-1 ring-amber-300' : undefined}>
            <AlgebraExpression node={expression.power.base} symbols={symbols}/><sup><AlgebraExpression node={expression.power.exponent} symbols={symbols}/></sup>
        </span></>;
}

function Situation({scene}: {scene: ExpressionPartScenario}) {
    switch (scene.kind) {
        case 'hourly-rental': return <p>A tool shop charges a fixed fee of {scene.fixed} dollars plus {scene.rate} dollars for each hour of use.
            Let <i>x</i> be the rental time in hours. The expression gives the total charge in dollars.</p>;
        case 'tank-fill': return <p>A tank starts with {scene.fixed} liters. A pump adds {scene.rate} liters each minute, with no water leaving the tank.
            Let <i>x</i> be the pumping time in minutes. The expression gives the volume in liters.</p>;
        case 'savings': return <p>An account starts with <i>P</i> dollars. Each period earns interest at the same fractional rate <i>r</i> on the current balance,
            with no deposits or withdrawals. The expression gives the balance after <i>n</i> whole periods.</p>;
        case 'culture': return <p>A culture starts with a population of <i>P</i> organisms. A model predicts that its population increases by the same fraction
            {' '}<i>r</i> each period. The expression gives its modeled population after <i>n</i> whole periods.</p>;
        case 'kits': return <p>Each of <i>q</i> identical kits contains <i>a</i> clips and <i>b</i> pins. The expression gives the total number of pieces in all the kits.</p>;
        case 'assembly': return <p>A workshop completes <i>q</i> units. Assembling each takes <i>a</i> minutes and inspecting it takes <i>b</i> minutes.
            The tasks run one after the other. The expression gives the total work time in minutes.</p>;
    }
}

function CompositeQuestion({scene}: {scene: Extract<ExpressionPartScenario, {originalOuter: number}>}) {
    const change = {
        savings: 'the opening deposit changes from $' + scene.originalOuter + ' to $' + scene.revisedOuter,
        culture: 'the initial population changes from ' + scene.originalOuter + ' to ' + scene.revisedOuter + ' organisms',
        kits: 'the number of kits changes from ' + scene.originalOuter + ' to ' + scene.revisedOuter,
        assembly: 'the number of completed units changes from ' + scene.originalOuter + ' to ' + scene.revisedOuter
    }[scene.kind];
    return <p>Suppose only {change}. Identify the complete factor that stays fixed. What single quantity does it represent,
        and how does that quantity determine the total?</p>;
}

function PartMeaning({data}: {data: ContextualExpressionPartProblem}) {
    const {part, scenario} = data;
    if ('rate' in scenario) {
        switch (part.referent) {
            case 'rental-charge': return <>is the duration-dependent charge in dollars. It multiplies {scenario.rate} dollars per hour by the hours rented,
                and adds that charge to the fixed fee.</>;
            case 'added-volume': return <>is the volume of water added during pumping, measured in liters. It multiplies the flow in liters per minute
                by the pumping time and adds that volume to the starting amount.</>;
            case 'hourly-price': return <>is the coefficient of <i>x</i>. It means {scenario.rate} dollars per hour.
                Each additional rental hour increases the total charge by {scenario.rate} dollars.</>;
            case 'flow-rate': return <>is the coefficient of <i>x</i>. It means {scenario.rate} liters per minute.
                Each additional minute of pumping increases the tank volume by {scenario.rate} liters.</>;
            case 'rental-duration': return <>is the number of rental hours. As a factor, it scales the hourly price to the charge for all the hours of use.</>;
            case 'filling-time': return <>is the number of minutes the pump runs. As a factor, it scales the per-minute flow to the total number of liters added.</>;
        }
    }
    switch (part.referent) {
        case 'balance-multiplier': return <>is the accumulated balance multiplier, a unitless factor. Each period multiplies the balance by 1 + r,
            and all n periods together scale the original principal. Only r and n determine this factor, so changing P alone leaves it fixed.</>;
        case 'population-multiplier': return <>is the population growth factor over all n periods. It is unitless. Multiplying the initial population by it
            gives the modeled final population. The period rate r and period count n stay fixed when only P changes.</>;
        case 'items-per-kit': return <>is the number of pieces in one kit, clips and pins together. Multiplying it by q counts pieces in all kits.
            Changing q leaves the contents a and b of each kit fixed.</>;
        case 'minutes-per-unit': return <>is the work time in minutes for one unit, including assembly and inspection. Multiplying it by q gives total work time.
            Changing q leaves the two per-unit times a and b fixed.</>;
    }
}

export function ContextualExpressionPart({data, answer}: {data: ContextualExpressionPartProblem; answer: boolean}) {
    validateProblemData('algebra-contextual-part-interpretation', data, ['scenario', 'symbols', 'expression', 'part']);
    if (!isContextualExpressionPart(data)) throw new ViewValidationError('algebra-contextual-part-interpretation', 'Check the expression, designated part and quantitative context.');
    const composite = data.part.role === 'composite';
    return <ExerciseCard title="Interpret the expression in context">
        <Situation scene={data.scenario}/>
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-2xl"><QuantityExpression data={data} mark={!composite || answer}/></div>
        {'originalOuter' in data.scenario ? <CompositeQuestion scene={data.scenario}/>
            : <p>What does the highlighted {data.part.role} represent here? Explain how it contributes to the total and include the relevant units.</p>}
        {answer && <WorkedAnswer><p><strong><QuantityExpression data={data} mark={false} partOnly/></strong>{' '}<PartMeaning data={data}/></p></WorkedAnswer>}
    </ExerciseCard>;
}
