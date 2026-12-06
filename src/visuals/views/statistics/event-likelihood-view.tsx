import type {ReactNode} from 'react';
import type {ChanceEventAssignment, ChanceLikelihoodInterpretationProblem, ChanceLikelihoodOrderProblem, SignedRational} from '../../../types/problems.ts';

type LikelihoodProblem = ChanceLikelihoodInterpretationProblem | ChanceLikelihoodOrderProblem;

export const probabilityText = ({numerator, denominator}: SignedRational): string => denominator === 1 ? String(numerator) : `${numerator}/${denominator}`;

const experimentDescriptions: Record<LikelihoodProblem['experiment']['kind'], string> = {
    spinner: 'Spin a spinner once and record the color where it stops.'
};

export function LikelihoodCard({title, experiment, description, children}: {
    title: string;
    experiment: LikelihoodProblem['experiment'];
    description?: string;
    children: ReactNode;
}) {
    return <main className="w-[700px] max-w-[96vw] space-y-4 rounded-2xl border border-slate-200 bg-slate-50 p-6 text-lg text-slate-900">
        <h1 className="text-2xl font-semibold">{title}</h1>
        <p data-role="chance-experiment">{description ?? experimentDescriptions[experiment.kind]}</p>
        {children}
    </main>;
}

export function EventProbabilities({assignments}: {assignments: readonly ChanceEventAssignment[]}) {
    return <table className="w-full text-left" data-role="event-probabilities">
        <thead className="bg-slate-200"><tr><th className="p-2" scope="col">Event</th><th className="p-2" scope="col">Assigned probability</th></tr></thead>
        <tbody>{assignments.map(event => <tr key={event.id} className="border-b border-slate-200 bg-white" data-event-id={event.id}>
            <th className="p-2 font-normal" scope="row">{event.label}</th>
            <td className="p-2 font-mono" data-role="assigned-probability">{probabilityText(event.probability)}</td>
        </tr>)}</tbody>
    </table>;
}

export function ProbabilityScale({probability}: {probability: SignedRational}) {
    const position = 34 + 432 * probability.numerator / probability.denominator;
    return <svg viewBox="0 0 500 90" className="w-full max-w-[500px]" data-role="assigned-probability-scale" aria-label="Assigned probability on a scale from zero to one">
        <line x1="34" x2="466" y1="45" y2="45" stroke="#334155" strokeWidth="2" />
        {[[34, '0'], [250, '1/2'], [466, '1']].map(([x, label]) => <g key={label}>
            <line x1={x} x2={x} y1="39" y2="51" stroke="#334155" strokeWidth="2" />
            <text x={x} y="72" textAnchor="middle" fontSize="16" fill="#334155">{label}</text>
        </g>)}
        <circle cx={position} cy="45" r="6" fill="#047857" />
        <text x={position} y="26" textAnchor="middle" fill="#065f46" fontSize="17" fontWeight="700">{probabilityText(probability)}</text>
    </svg>;
}
