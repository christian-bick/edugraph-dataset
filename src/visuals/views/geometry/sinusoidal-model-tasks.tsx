import type {SinusoidalModelProblem} from '../../../types/problems.ts';
import {ExerciseCard, WorkedAnswer} from '../quantitative-display.tsx';

type Props = {data: SinusoidalModelProblem; answer: boolean};
const contexts = {
    'water-level': {quantity: 'Water depth', unit: 'm', time: 'hours'},
    'platform-height': {quantity: 'Platform height', unit: 'm', time: 'seconds'},
    temperature: {quantity: 'Temperature', unit: '°C', time: 'hours'}
};

function Rule({data}: {data: SinusoidalModelProblem}) {
    return <span>{data.midline} + {data.amplitude} {data.function === 'sine' ? 'sin' : 'cos'}
        {'('}(2π/{data.period}){data.phase ? `(t − ${data.phase})` : 't'}{')'}</span>;
}

export function SinusoidalModelSelectionTask({data, answer}: Props) {
    const {quantity, unit, time} = contexts[data.context];
    const phaseEvent = data.function === 'sine' ? 'crosses the midline while rising' : 'reaches a maximum';
    return <ExerciseCard title={`Choose a ${data.function} model`}>
        <p>{quantity} varies periodically with amplitude {data.amplitude} {unit}, midline {data.midline} {unit}
            and frequency 1/{data.period} cycle per {time === 'hours' ? 'hour' : 'second'}.
            It {phaseEvent} at t = {data.phase}.</p>
        <p>Write a {data.function} rule for the quantity at time t in {time}. Explain how the rule fits those measurements.</p>
        {answer && <WorkedAnswer>
            <p>The period is {data.period} {time}, so the angular factor is 2π/{data.period} radians per input unit.</p>
            <p>Use an amplitude of {data.amplitude}, vertical shift {data.midline} and phase shift {data.phase}.</p>
            <p>One model is y = <Rule data={data} />. At t = {data.phase}, the model {phaseEvent}.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}

export function SinusoidalGraphTask({data, answer, technology}: Props & {technology?: boolean}) {
    const {phase, midline, amplitude, period, referencePoints} = data;
    const samples = Array.from({length: 97}, (_, index) => {
        const x = phase + period * index / 96, angle = 2 * Math.PI * index / 96;
        const relative = data.function === 'sine' ? Math.sin(angle) : Math.cos(angle);
        return {x, y: midline + amplitude * relative};
    });
    const X = (x: number) => 62 + 420 * (x - phase) / period;
    const Y = (y: number) => 118 - 69 * (y - midline) / amplitude;
    return <ExerciseCard title="Graph one cycle of the sinusoid">
        <p>y = <Rule data={data} /></p>
        <p>{technology ? 'Plot the function using a graphing tool.' : 'Sketch the function on axes.'}
            {' '}Show one full cycle with a repeated reference height. Mark the midline, amplitude and period.</p>
        {answer && <>
            <svg viewBox="0 0 555 242" className="w-full" role="img" aria-label="One cycle with its midline, amplitude and period">
                <line x1="62" y1="31" x2="62" y2="190" stroke="#334155" />
                <line x1="62" y1="190" x2="495" y2="190" stroke="#334155" />
                <text x="54" y="23" fontSize="13">y</text><text x="502" y="193" fontSize="13">t</text>
                {[midline - amplitude, midline, midline + amplitude].map(level =>
                    <g key={level}><line x1="62" y1={Y(level)} x2="492" y2={Y(level)}
                        stroke={level === midline ? '#9d174d' : '#cbd5e1'} strokeDasharray={level === midline ? '5 3' : undefined} />
                        <text x="55" y={Y(level) + 4} textAnchor="end" fontSize="12">{level}</text>
                    </g>)}
                <polyline points={samples.map(point => `${X(point.x)},${Y(point.y)}`).join(' ')}
                    stroke="#1e40af" strokeWidth="2.7" fill="none" />
                {referencePoints.map(point => <g key={point.x}>
                    <circle cx={X(point.x)} cy={Y(point.y)} r="3.5" fill="#1e40af" />
                    <text x={X(point.x)} y="205" textAnchor="middle" fontSize="12">{point.x}</text>
                </g>)}
                <path d="M 502 49 h 8 v 69 h -8" fill="none" stroke="#9d174d" />
                <text x="515" y="87" fontSize="12">{amplitude}</text>
                <path d="M 62 214 v 6 h 420 v -6" fill="none" stroke="#334155" />
                <text x="272" y="235" textAnchor="middle" fontSize="13">Period {period}</text>
            </svg>
            <WorkedAnswer>
                <p>The midline is y = {midline}. The output ranges from {midline - amplitude} to {midline + amplitude},
                    so its amplitude is {amplitude}.</p>
                <p>One cycle starts at t = {phase} and ends at t = {phase + period}, with the same output
                    {' '}{referencePoints[0]!.y}. The period is {period}.</p>
            </WorkedAnswer>
        </>}
    </ExerciseCard>;
}
