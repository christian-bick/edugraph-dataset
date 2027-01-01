import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isSafeInteger} from '../../../../types/problem-guards/values.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {PairedEventCountViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'paired-event-count';
const settings = {
    handshakes: ['people', 'Each person shakes hands with every other person exactly once.', 'handshakes'],
    'team-matches': ['teams', 'Every team plays every other team exactly once.', 'matches'],
    'class-projects': ['students', 'Each project has exactly two students. Every pair of students works together on exactly one project.', 'projects']
} as const;

function PairGrid({count}: {count: number}) {
    const indices = Array.from({length: count}, (_, index) => index);
    const width = 24;
    const extent = width * (count + 1);
    return <svg viewBox={`0 0 ${extent} ${extent}`} className="block h-auto w-full max-w-[340px]"
        role="img" aria-label="Grid of ordered encounters with the two records for one pair highlighted">
        {indices.map(index => <g key={index} fill="#334155" fontSize="12" textAnchor="middle">
            <text x={(index + 1.5) * width} y="16">{index + 1}</text>
            <text x="12" y={(index + 1.6) * width}>{index + 1}</text>
        </g>)}
        {indices.flatMap(row => indices.map(column => {
            const doubledPair = (row === 0 && column === 1) || (row === 1 && column === 0);
            return <rect key={`${row}-${column}`} x={(column + 1) * width} y={(row + 1) * width}
                width={width - 1} height={width - 1} rx="2" fill={row === column ? '#f1f5f9' : doubledPair ? '#2563eb' : '#bfdbfe'} />;
        }))}
    </svg>;
}

export function PairedEventCountCore({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const {problem: {data}, isSolutionView} = payload;
    if (!data || data.kind !== 'paired-encounters' || !isSafeInteger(data.count) || data.count < 2 || data.count > 16
        || !Object.hasOwn(settings, data.context) || !isSafeInteger(data.counting?.encountersPerParticipant)
        || !isSafeInteger(data.counting.orderedRecords) || !isSafeInteger(data.counting.distinctEncounters)) {
        throw new ViewValidationError(VIEW_ID, 'Expected one group with a single event per unordered pair and its ordered and distinct counts.');
    }
    const [participants, context, events] = settings[data.context];
    const {encountersPerParticipant, orderedRecords, distinctEncounters} = data.counting;
    return <ExerciseCard title="Count the encounters">
        <p>There are {data.count} {participants}. {context}</p>
        <p>How many {events} are there? Explain what happens if each participant records all their own encounters.</p>
        {isSolutionView && <>
            <PairGrid count={data.count} />
            <WorkedAnswer>
                <p>Each of the {data.count} participants records {encountersPerParticipant} encounters,
                    so there are {data.count} × {encountersPerParticipant} = {orderedRecords} records.</p>
                <p>Each encounter appears twice. For example, the two highlighted cells record the encounter of 1 and 2 in opposite orders.</p>
                <p className="font-semibold">{orderedRecords} ÷ 2 = {distinctEncounters} {events}.</p>
            </WorkedAnswer>
        </>}
    </ExerciseCard>;
}

const View = withConfig(PairedEventCountViewSchema, PairedEventCountCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
