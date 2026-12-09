import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {withConfig} from '../../withConfig.tsx';
import {PolynomialCard} from '../polynomial-operation-display.tsx';
import {FormulaSubjectRearrangementViewSchema} from './spec.ts';
import '../../../../tailwind.css';

type Payload = ViewRenderPayload<'formula-subject-rearrangement'>;
function FormulaSubjectRearrangement({payload}: {payload: Payload}) {
    const {name, equation, subject, domain, transformation, branches} = payload.problem.data;
    return <PolynomialCard title="Rearrange the formula">
        <p>{name}</p>
        <p className="rounded bg-slate-100 p-3 text-xl">{equation}</p>
        <p>{domain}</p>
        <p>Make <i>{subject}</i> the subject with the other quantities held fixed. Show equivalent steps
            and state the conditions under which each result holds.</p>
        {payload.isSolutionView && <div className="space-y-3 rounded border border-emerald-500 p-3">
            <p>{transformation}</p>
            {branches.map(({condition, result, reason}) => <section key={condition} className="space-y-1">
                <h2 className="font-semibold">{condition}</h2>
                <p>{result}</p>
                <p>{reason}</p>
            </section>)}
        </div>}
    </PolynomialCard>;
}

const View = withConfig(FormulaSubjectRearrangementViewSchema, FormulaSubjectRearrangement);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: Payload) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
