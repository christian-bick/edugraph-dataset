import {StatementRelation} from './algebra-statement-format.tsx';
import {exactNumericNotation} from './numerical-power-expression-format.tsx';
import {TwoStepEquationWork, TwoStepOriginalCheck, TwoStepStory, twoStepQuantity, type TwoStepEquationData} from './two-step-equation-work.tsx';

export function TwoStepEquationModelBody({data, isSolutionView}: {data: TwoStepEquationData; isSolutionView: boolean}) {
    const quantity = twoStepQuantity(data);
    const symbol = data.variable.symbol;
    return <main className="rounded-2xl border border-slate-200 bg-white p-6 text-slate-900" style={{width: 800, maxWidth: '96vw'}}>
        <h1 className="text-2xl font-bold">Model and solve an equation</h1>
        <div className="mt-4 rounded-xl bg-slate-100 p-5"><TwoStepStory data={data} /></div>
        {isSolutionView ? <div className="mt-5 space-y-3 rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-emerald-900" data-role="two-step-model-answer">
            <p>Let <i>{symbol}</i> represent {quantity.meaning}, measured in {quantity.unit}.</p>
            <div className="text-2xl leading-loose"><StatementRelation statement={data.twoStep.original} variable={data.variable} /></div>
            <TwoStepEquationWork data={data} />
            <TwoStepOriginalCheck data={data} />
            <p className="font-semibold">{quantity.meaning.charAt(0).toUpperCase() + quantity.meaning.slice(1)} is {exactNumericNotation(data.twoStep.originalCheck.binding.notation)} {quantity.unit}.</p>
        </div> : <p className="mt-5 rounded-xl border-2 border-dashed border-slate-300 p-4" data-role="two-step-model-prompt">Define <i>{symbol}</i> with its unit, write an equation, then solve it. Show your steps and give the answer in context.</p>}
    </main>;
}
