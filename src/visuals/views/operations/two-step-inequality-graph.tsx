import {StatementDomain, StatementRelation} from './algebra-statement-format.tsx';
import {StatementSolutionLine} from './algebra-statement-numberline.tsx';
import {InequalityWorkLine, TwoStepInequalityWork, type TwoStepInequalityData} from './two-step-inequality-work.tsx';

export function TwoStepInequalityGraphBody({data, isSolutionView, seed}: {data: TwoStepInequalityData; isSolutionView: boolean; seed: number}) {
    return <main className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 text-slate-900" style={{width: 800, maxWidth: '96vw'}}>
        <h1 className="text-2xl font-bold">Solve and graph an inequality</h1>
        <div className="rounded-xl bg-slate-100 p-4" data-role="two-step-graph-given">
            <p>Admissible values: <StatementDomain domain={data.ambientDomain} />.</p>
            {!isSolutionView && <InequalityWorkLine><StatementRelation statement={data.twoStep.original} variable={data.variable} /></InequalityWorkLine>}
        </div>
        {isSolutionView ? <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4"><TwoStepInequalityWork data={data} /></div>
            : <p>Solve the inequality. On the number line, mark every admissible value that satisfies it.</p>}
        <StatementSolutionLine data={data} isSolutionView={isSolutionView} seed={seed} />
    </main>;
}
