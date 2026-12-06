import type {CompoundBinaryOutcome, CompoundTrialEnumerationProblem} from '../../../types/problems.ts';

type TrialRecord = CompoundTrialEnumerationProblem['records'][number];
export type TrialRepresentation = 'list' | 'table' | 'tree';
type Symbols = readonly [string, string];

const outcomes = [0, 1] as const;
const response = <span className="inline-block h-5 min-w-32 border-b-2 border-dotted border-slate-400 align-middle" aria-label="Write records here" />;
const recordText = (record: TrialRecord, symbols: Symbols) => record.map(outcome => symbols[outcome]).join('');

function TrialRecords({records, symbols}: {records: readonly TrialRecord[]; symbols: Symbols}) {
    return records.map(record => <span className="inline-block rounded bg-slate-100 px-2 py-0.5 font-mono font-semibold"
        key={record.join('')} data-role="compound-terminal-record">{recordText(record, symbols)}</span>);
}

type TreeNode = {x: number; y: number; terminal: boolean; prefix: readonly CompoundBinaryOutcome[]};

function completedTree(records: readonly TrialRecord[], x: (depth: number) => number): Map<string, TreeNode> {
    const prefixes = new Map<string, {prefix: TrialRecord; first: number; last: number; terminal: boolean}>();
    for (const [row, record] of records.entries()) {
        for (let depth = 0; depth <= record.length; depth++) {
            const prefix = record.slice(0, depth);
            const key = prefix.join('');
            const previous = prefixes.get(key);
            if (previous) previous.last = row;
            else prefixes.set(key, {prefix, first: row, last: row, terminal: depth === record.length});
        }
    }
    return new Map([...prefixes].map(([key, {prefix, first, last, terminal}]) =>
        [key, {x: x(prefix.length), y: 58 + 28 * (first + last) / 2, terminal, prefix}]));
}

function TrialRecordTree({records, roundLimit, symbols, showRecords}: {
    records: readonly TrialRecord[];
    roundLimit: number;
    symbols: Symbols;
    showRecords: boolean;
}) {
    const x = (depth: number) => 57 + depth * 434 / roundLimit;
    const orderedRecords = [...records].sort();
    const nodes = showRecords ? completedTree(orderedRecords, x) : new Map<string, TreeNode>([
        ['', {x: x(0), y: 90, terminal: false, prefix: []}],
        ['0', {x: x(1), y: 59, terminal: false, prefix: [0]}],
        ['1', {x: x(1), y: 121, terminal: false, prefix: [1]}]
    ]);
    const height = showRecords ? 84 + 28 * (records.length - 1) : 150;
    return <svg viewBox={`0 0 587 ${height}`} className="w-full max-w-[650px]" role="img"
        aria-label={showRecords ? 'Completed trial outcome tree' : 'Starter outcome tree with space to finish the branches'}
        data-role="compound-coin-tree">
        {Array.from({length: roundLimit}, (_, index) => <text key={index} x={x(index + 1)} y="23" textAnchor="middle" fill="#334155"
            fontSize="15" fontWeight="600">Step {index + 1}</text>)}
        {!showRecords && <g>
            <rect x={x(1) + 32} y="44" width={560 - x(1) - 32} height="91" rx="8" fill="#f8fafc" stroke="#94a3b8" strokeDasharray="5 4" />
            <text x={(x(1) + 592) / 2} y="82" textAnchor="middle" fill="#334155" fontSize="15">Add branches where needed.</text>
            <text x={(x(1) + 592) / 2} y="107" textAnchor="middle" fill="#334155" fontSize="15">Label every complete record.</text>
        </g>}
        <text x={nodes.get('')!.x - 9} y={nodes.get('')!.y + 5} textAnchor="end" fill="#0f172a" fontSize="16">Start</text>
        {[...nodes].flatMap(([key, node]) => {
            if (!key) return [];
            const parent = nodes.get(key.slice(0, -1))!;
            return [<path key={key} d={`M${parent.x} ${parent.y} L${node.x} ${node.y}`} fill="none" stroke="#64748b" strokeWidth="2" />];
        })}
        {[...nodes].map(([key, {x: nodeX, y: nodeY, terminal, prefix}]) => <g key={key}>
            <circle cx={nodeX} cy={nodeY} r="3.5" fill="#0f172a" />
            {key && <text x={nodeX - 20} y={nodeY - 5} textAnchor="middle" fill="#0f172a" fontSize="15" fontWeight="600"
                stroke="#fff" strokeWidth="4" paintOrder="stroke">{symbols[prefix.at(-1)!]}</text>}
            {terminal && <text x={nodeX + 8} y={nodeY + 5} fill="#065f46" fontSize="15" data-role="compound-terminal-record">End: {recordText(prefix, symbols)}</text>}
        </g>)}
    </svg>;
}

export function CompoundTrialSampleSpace({records, representation, showRecords, roundLimit, symbols}: {
    records: CompoundTrialEnumerationProblem['records'];
    representation: TrialRepresentation;
    showRecords: boolean;
    roundLimit: number;
    symbols: Symbols;
}) {
    const groups = outcomes.map(outcome => ({symbol: symbols[outcome], records: records.filter(record => record[0] === outcome)}));
    if (representation === 'tree') return <TrialRecordTree records={records} roundLimit={roundLimit} symbols={symbols} showRecords={showRecords} />;
    if (representation === 'table') return <table className="w-full border-collapse text-left" data-role="compound-coin-table">
        <thead className="bg-slate-100">
            <tr>
                <th scope="col" className="w-1/3 p-2">First result</th>
                <th scope="col" className="p-2">Complete records</th>
            </tr>
        </thead>
        <tbody>
            {groups.map(({symbol, records: rowRecords}) => <tr key={symbol} className="border-t border-slate-200">
                <th scope="row" className="p-2">{symbol}</th>
                <td className="p-2"><span className="flex flex-wrap gap-2">{showRecords ? <TrialRecords records={rowRecords} symbols={symbols} /> : response}</span></td>
            </tr>)}
        </tbody>
    </table>;
    return <ul className="space-y-3 px-2" data-role="compound-coin-list">
        {groups.map(({symbol, records: rowRecords}) => <li key={symbol} className="flex flex-wrap items-baseline gap-2">
            <strong>First result {symbol}</strong>
            {showRecords ? <TrialRecords records={rowRecords} symbols={symbols} /> : response}
        </li>)}
    </ul>;
}
