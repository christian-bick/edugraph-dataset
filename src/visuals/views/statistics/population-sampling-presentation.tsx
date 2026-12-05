import type {ReactNode} from 'react';
import type {SamplingClub, SamplingMember, SamplingObservation, SamplingStatistic, SamplingTravelGroup} from '../../../types/problems.ts';
import {distributionValue} from './numerical-distribution-format.tsx';

const clubs: Record<SamplingClub, string> = {'reading-club': 'reading club', 'art-club': 'art club', 'puzzle-club': 'puzzle club'};
const groups: readonly {id: SamplingTravelGroup; title: string}[] = [
    {id: 'early-bus', title: 'Early bus'},
    {id: 'later-transport', title: 'Later transportation'}
];
export const clubName = (club: SamplingClub): string => clubs[club];
export const supportQuestion = 'Supports moving the meetings to after school';
export const minutesQuestion = 'Minutes spent on the club activity at the last meeting';
export const formatSampleStatistic = (statistic: SamplingStatistic): string => `${distributionValue(statistic.value)}${statistic.kind === 'mean' ? ' minutes' : ''}`;

export function SamplingCard({title, children}: {title: string; children: ReactNode}) {
    return <main className="w-[760px] max-w-[96vw] rounded-xl border border-slate-200 bg-slate-50 p-6 text-lg text-slate-900">
        <h1 className="text-2xl font-semibold">{title}</h1>{children}
    </main>;
}

export function SamplingAnswer({children}: {children: ReactNode}) {
    return <section className="mt-4 space-y-3 rounded-lg border border-emerald-500 bg-white p-4" data-role="sampling-solution">{children}</section>;
}

export function SamplingRoster({club, roster}: {club: SamplingClub; roster: readonly SamplingMember[]}) {
    return <section className="mt-4 space-y-2 rounded-lg border border-slate-300 bg-white p-3" data-role="sampling-roster">
        <h2 className="font-semibold">Population · All {roster.length} students in the {clubName(club)}</h2>
        {groups.map(({id, title}) => <p key={id} className="flex flex-wrap items-baseline gap-2 text-base">
            <strong>{title}:</strong>{roster.filter(member => member.group === id).map(member =>
                <span key={member.id} className="rounded bg-slate-100 px-2 py-0.5 font-mono" data-role="sampling-member">{member.id}</span>)}
        </p>)}
    </section>;
}

export function SamplingObservationTable({records, kind, isRoster = false}: {
    records: readonly SamplingObservation[]; kind: SamplingStatistic['kind']; isRoster?: boolean;
}) {
    return <table className="mt-4 w-full border-collapse text-center text-base" data-role="sampling-records">
        <caption className="pb-2 text-left font-semibold">{isRoster ? 'Measurements for the full roster' : 'Observed sample'} · {kind === 'mean' ? minutesQuestion : supportQuestion}</caption>
        <tbody>
            <tr className="bg-slate-100"><th scope="row" className="border border-slate-200 p-2 text-left">Student ID</th>
                {records.map(row => <td key={row.id} className="border border-slate-200 p-2 tabular-nums">{row.id}</td>)}
            </tr>
            <tr className="bg-white"><th scope="row" className="border border-slate-200 p-2 text-left">{kind === 'mean' ? 'Minutes' : 'Response'}</th>
                {records.map(row => <td key={row.id} className="border border-slate-200 p-2 tabular-nums">
                    {kind === 'mean' ? row.minutes : row.supports ? 'Yes' : 'No'}
                </td>)}
            </tr>
        </tbody>
    </table>;
}

export function UniformRosterRule({size}: {size: number}) {
    return <p>Read independent random digits from 0 to 9, each equally likely. Use digits 0–7 as student IDs.
        Skip 8, 9 and any ID already selected in that sample. Stop when you have {size} different IDs.</p>;
}

export function SamplingTape({tape}: {tape: readonly number[]}) {
    return <div className="mt-4 rounded-lg border border-slate-300 bg-white p-3" data-role="sampling-digit-tape">
        <p className="mb-1 text-base font-semibold">Random digits, read left to right</p>
        <div className="flex flex-wrap gap-1">
            {tape.map((digit, index) => <span className="rounded bg-slate-100 px-2 py-0.5 font-mono" key={index}>{digit}</span>)}
        </div>
    </div>;
}
