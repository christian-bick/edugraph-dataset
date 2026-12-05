import type {CompoundChanceProblem} from '../../../types/problems.ts';

type CoinData = Extract<CompoundChanceProblem, {profile: 'enumerate'}>;
type CoinRecord = CoinData['records'][number];
export type CoinRepresentation = 'list' | 'table' | 'tree';

const firstTosses = ['H', 'T'] as const;
const response = <span className="inline-block h-5 min-w-32 border-b-2 border-dotted border-slate-400 align-middle" aria-label="Write records here" />;

function CoinRecords({records}: {records: readonly CoinRecord[]}) {
    return records.map((record, index) => <span className="inline-block rounded bg-slate-100 px-2 py-0.5 font-mono font-semibold"
        key={index} data-role="compound-terminal-record">{record.join('')}</span>);
}

function CoinRecordTree({records, showRecords}: {records: CoinData['records']; showRecords: boolean}) {
    const leafRows = showRecords ? firstTosses.flatMap(toss => records.filter(record => record[0] === toss))
        .map((record, index) => ({record, y: 55 + index * 38})) : [];
    const groups = firstTosses.map((toss, index) => {
        const leaves = leafRows.filter(({record}) => record[0] === toss);
        const y = leaves.length > 0 ? (leaves[0]!.y + leaves[leaves.length - 1]!.y) / 2 : 65 + index * 56;
        return {toss, leaves, y};
    });
    const startY = (groups[0]!.y + groups[1]!.y) / 2;
    const height = showRecords ? leafRows[leafRows.length - 1]!.y + 22 : 150;
    return <svg viewBox={`0 0 520 ${height}`} className="w-full max-w-[620px]" role="img"
        aria-label={showRecords ? 'Completed coin toss outcome tree' : 'Coin toss tree with space for branches and complete records'}
        data-role="compound-coin-tree">
        <text x="167" y="24" textAnchor="middle" fill="#334155" fontSize="16" fontWeight="600">First toss</text>
        <text x="335" y="24" textAnchor="middle" fill="#334155" fontSize="16" fontWeight="600">Second toss, if needed</text>
        <text x="46" y={startY + 5} textAnchor="middle" fill="#0f172a" fontSize="17">Start</text>
        {groups.map(({toss, leaves, y}) => <g key={toss}>
            <path d={`M72 ${startY} L190 ${y}`} fill="none" stroke="#64748b" strokeWidth="2" />
            <circle cx="190" cy={y} r="4" fill="#0f172a" />
            <text x="130" y={(startY + y) / 2 - 7} textAnchor="middle" fill="#0f172a" fontSize="17" fontWeight="600">{toss}</text>
            {leaves.map(({record, y: leafY}) => record.length === 1
                ? <text key={record.join('')} x="210" y={leafY + 5} fill="#065f46" fontSize="17" data-role="compound-terminal-record">End: {record.join('')}</text>
                : <g key={record.join('')}>
                    <path d={`M190 ${y} L391 ${leafY}`} fill="none" stroke="#64748b" strokeWidth="2" />
                    <circle cx="391" cy={leafY} r="4" fill="#0f172a" />
                    <text x="297" y={(y + leafY) / 2 - 7} textAnchor="middle" fill="#0f172a" fontSize="17" fontWeight="600">{record[1]}</text>
                    <text x="405" y={leafY + 5} fill="#065f46" fontSize="17" data-role="compound-terminal-record">End: {record.join('')}</text>
                </g>)}
        </g>)}
        {!showRecords && <g>
            <rect x="232" y="43" width="270" height="93" rx="8" fill="#f8fafc" stroke="#94a3b8" strokeDasharray="5 4" />
            <text x="367" y="85" textAnchor="middle" fill="#334155" fontSize="15">Add branches where needed.</text>
            <text x="367" y="107" textAnchor="middle" fill="#334155" fontSize="15">Label every complete record.</text>
        </g>}
    </svg>;
}

export function CoinSampleSpace({records, representation, showRecords}: {
    records: CoinData['records'];
    representation: CoinRepresentation;
    showRecords: boolean;
}) {
    const groups = firstTosses.map(toss => ({toss, records: showRecords ? records.filter(record => record[0] === toss) : []}));
    if (representation === 'tree') return <CoinRecordTree records={records} showRecords={showRecords} />;
    if (representation === 'table') return <table className="w-full border-collapse text-left" data-role="compound-coin-table">
        <thead className="bg-slate-100">
            <tr>
                <th scope="col" className="w-1/3 p-2">First toss</th>
                <th scope="col" className="p-2">Complete records</th>
            </tr>
        </thead>
        <tbody>
            {groups.map(({toss, records: rowRecords}) => <tr key={toss} className="border-t border-slate-200">
                <th scope="row" className="p-2">{toss}</th>
                <td className="p-2"><span className="flex flex-wrap gap-2">{showRecords ? <CoinRecords records={rowRecords} /> : response}</span></td>
            </tr>)}
        </tbody>
    </table>;
    return <ul className="space-y-3 px-2" data-role="compound-coin-list">
        {groups.map(({toss, records: rowRecords}) => <li key={toss} className="flex flex-wrap items-baseline gap-2">
            <strong>First toss {toss}</strong>
            {showRecords ? <CoinRecords records={rowRecords} /> : response}
        </li>)}
    </ul>;
}
