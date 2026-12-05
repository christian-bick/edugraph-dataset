import type {ChanceFrequencyLog, ChanceSpinner, SignedRational} from '../../../types/problems.ts';
import {probabilityText} from './event-likelihood-view.tsx';

const sectorColors: Readonly<Record<string, string>> = {
    blue: '#bae6fd', red: '#fecaca', green: '#bbf7d0', yellow: '#fef08a', orange: '#fed7aa', purple: '#e9d5ff'
};
const polar = (radius: number, angle: number) => [120 + radius * Math.cos(angle), 120 + radius * Math.sin(angle)];

export function EqualSectorSpinner({experiment, highlighted}: {experiment: ChanceSpinner; highlighted?: readonly number[]}) {
    const arc = 2 * Math.PI / experiment.outcomes.length;
    return <svg viewBox="0 0 240 240" className="w-full max-w-60" role="img"
        aria-label={`Equal spinner sections: ${experiment.outcomes.map(outcome => outcome.label).join(', ')}`}
        data-role="equal-sector-spinner">
        {experiment.outcomes.map(({id, label}, index) => {
            const start = index * arc - Math.PI / 2;
            const end = start + arc;
            const angle = start + arc / 2;
            const [crossX, crossY] = polar(97, start);
            const [endX, endY] = polar(97, end);
            const [textX, textY] = polar(63, angle);
            const isHit = highlighted?.includes(index);
            const fill = sectorColors[id] ?? (isHit ? '#bbf7d0' : '#f1f5f9');
            return <g key={id} data-sector={label} data-favorable={isHit || undefined}>
                <path d={`M120 120L${crossX} ${crossY}A97 97 0 0 1 ${endX} ${endY}Z`} fill={fill} stroke={isHit ? '#047857' : '#334155'}
                    strokeWidth={isHit ? '3' : '1.5'} />
                <text x={textX} y={textY} dominantBaseline="central" textAnchor="middle" fill="#0f172a" fontSize="13" fontWeight="600">{label}</text>
            </g>;
        })}
        <circle cx="120" cy="120" r="4" fill="#334155" />
    </svg>;
}

export function OutcomeFrequencyTable({experiment, log, empiricalMasses, showAssigned, showObservedFrequencies}: {
    experiment: ChanceSpinner;
    log: ChanceFrequencyLog;
    empiricalMasses?: readonly SignedRational[];
    showAssigned?: boolean;
    showObservedFrequencies?: boolean;
}) {
    const total = log.outcomeIndices.length;
    return <table className="w-full border-collapse text-left text-base" data-role="outcome-frequencies">
        <thead className="bg-slate-200"><tr>
            <th className="px-3 py-1" scope="col">Color</th>
            {showAssigned && <th className="px-3 py-1" scope="col">Model probability</th>}
            <th className="px-3 py-1" scope="col">Observed count</th>
            {showObservedFrequencies && <th className="px-3 py-1" scope="col">Observed fraction</th>}
            {empiricalMasses && <th className="px-3 py-1" scope="col">Probability estimate</th>}
        </tr></thead>
        <tbody>{experiment.outcomes.map((outcome, index) => <tr key={outcome.id} className="border-b border-slate-200 bg-white">
            <th className="px-3 py-1 font-normal" scope="row">{outcome.label}</th>
            {showAssigned && <td className="px-3 py-1 font-mono">{probabilityText(outcome.probability)}</td>}
            <td className="px-3 py-1 font-mono">{log.counts[index]}</td>
            {showObservedFrequencies && <td className="px-3 py-1 font-mono">{log.counts[index]}/{total}</td>}
            {empiricalMasses && <td className="px-3 py-1 font-mono" data-role="empirical-mass">{probabilityText(empiricalMasses[index])}</td>}
        </tr>)}</tbody>
    </table>;
}

export function EventFrequencyComparison({assigned, log}: {assigned: SignedRational; log: ChanceFrequencyLog}) {
    const last = log.batches[log.batches.length - 1];
    return <p data-role="event-frequency-comparison">
        The model gives <strong>{probabilityText(assigned)}</strong>. In {last.end} spins the event occurred {last.hits} times,
        so the observed fraction is <strong>{last.hits}/{last.end}</strong>.
    </p>;
}
