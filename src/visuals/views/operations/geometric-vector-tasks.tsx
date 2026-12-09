import type {PlaneVector} from '../../../types/geometric-vector-pair-problems.ts';
import type {GeometricVectorPairProblem} from '../../../types/problems.ts';
import {ExerciseCard, WorkedAnswer} from '../quantitative-display.tsx';

type Props = {data: GeometricVectorPairProblem; answer: boolean};
type Arrow = Readonly<{start: PlaneVector; end: PlaneVector; label: string; tone: 'first' | 'second' | 'result' | 'copy'; translated?: boolean}>;
const origin = [0, 0] as const;
const colors = {first: '#1e40af', second: '#0f766e', result: '#9d174d', copy: '#64748b'};
const constructionColors = {...colors, second: '#92400e', result: '#15803d'};
const rounded = (n: number) => Number(n.toFixed(2));
const pair = ([x, y]: PlaneVector) => `(${rounded(x)}, ${rounded(y)})`;
const arrow = (end: PlaneVector, label: string, tone: Arrow['tone'], start: PlaneVector = origin): Arrow =>
    ({start, end, label, tone});

function ArrowDiagram({arrows, extent, legend = false}: {arrows: readonly Arrow[]; extent?: number; legend?: boolean}) {
    const points = arrows.flatMap(({start, end}) => [...start, ...end]);
    const radius = extent ?? Math.max(2, ...points.map(Math.abs)) + 1.5;
    const X = (x: number) => 158 + 126 * x / radius;
    const Y = (y: number) => 147 - 126 * y / radius;
    const palette = legend ? constructionColors : colors;
    const diagram = <svg viewBox="0 0 316 294" className="w-[365px] max-w-full" role="img" aria-label="Directed vector construction">
        <line x1={X(-radius)} x2={X(radius)} y1={Y(0)} y2={Y(0)} stroke="#d8e1eb" />
        <line x1={X(0)} x2={X(0)} y1={Y(-radius)} y2={Y(radius)} stroke="#d8e1eb" />
        {arrows.map(({start, end, label, tone, translated}) => {
            const dx = X(end[0]) - X(start[0]), dy = Y(end[1]) - Y(start[1]);
            const length = Math.hypot(dx, dy) || 1;
            const ux = dx / length, uy = dy / length;
            const tx = X(end[0]), ty = Y(end[1]);
            const backX = tx - ux * 10, backY = ty - uy * 10;
            const mx = (X(start[0]) + tx) / 2, my = (Y(start[1]) + ty) / 2;
            const direction = tone === 'first' || tone === 'copy' ? -1 : 1;
            const color = palette[tone];
            return <g key={label}>
                {legend && <title>{label}</title>}
                <line x1={X(start[0])} y1={Y(start[1])} x2={tx} y2={ty} stroke={color} strokeWidth="2.8"
                    strokeDasharray={translated || tone === 'copy' ? '5 3' : undefined} />
                <path d={`M ${tx} ${ty} L ${backX - 4 * uy} ${backY + 4 * ux} L ${backX + 4 * uy} ${backY - 4 * ux} Z`} fill={color} />
                {!legend && <text x={mx - 13 * uy * direction} y={my + 13 * ux * direction - 3} textAnchor="middle"
                    paintOrder="stroke" stroke="#fff" strokeWidth="3" fontSize="13" fill={color}>{label}</text>}
            </g>;
        })}
    </svg>;
    if (!legend) return diagram;
    return <figure className="flex flex-wrap items-center gap-5">
        {diagram}
        <figcaption><ul className="space-y-2">
            {arrows.map(({label, tone, translated}) => <li key={label} className="flex items-center gap-2">
                <svg width="40" height="14" viewBox="0 0 40 14" aria-hidden="true">
                    <line x1="1" x2="31" y1="7" y2="7" stroke={palette[tone]} strokeWidth="2.8"
                        strokeDasharray={translated ? '5 3' : undefined}/>
                    <path d="M 28 2 L 39 7 L 28 12 Z" fill={palette[tone]}/>
                </svg>
                {label}
            </li>)}
        </ul></figcaption>
    </figure>;
}

export function VectorCombinationDrawTask({data, answer}: Props) {
    const v = data.first.components, w = data.second.components, sum = data.sum.components;
    const {construction} = data;
    const mode = construction === 'head-to-tail' || construction === 'difference' ? construction : 'parallelogram';
    const given = [arrow(v, 'v', 'first'), arrow(w, 'w', 'second')];
    const solution = mode === 'difference' ? [arrow(v, 'v − w', 'result', w)]
        : [{...arrow(sum, 'translated w', 'second', v), translated: true},
            ...(mode === 'parallelogram' ? [{...arrow(sum, 'translated v', 'first', w), translated: true}] : []),
            arrow(sum, 'v + w', 'result')];
    const prompt = {
        'head-to-tail': 'Translate w so its tail starts at the head of v. Draw the resultant from the original tail to the final tip.',
        parallelogram: 'Complete the parallelogram from the two common-tail vectors. Draw the diagonal starting at their common tail.',
        difference: 'Use the common tails to draw the directed difference v − w. Label where the difference starts and ends.'
    };
    const explanation = {
        'head-to-tail': 'The translated copy preserves the direction and length of w. The resultant joins the initial tail to the final tip.',
        parallelogram: 'The translated sides meet at the opposite corner. The resultant runs along the diagonal from the common tail.',
        difference: 'The difference begins at the tip of w and ends at the tip of v. Adding that displacement to w yields v.'
    };
    const extent = Math.max(2, ...[...v, ...w, ...sum].map(Math.abs)) + 1.5;
    return <ExerciseCard title={mode === 'difference' ? 'Draw the ordered vector difference' : 'Draw the vector sum'}>
        <p>{prompt[mode]}</p>
        <ArrowDiagram arrows={answer ? [...given, ...solution] : given} extent={extent} legend />
        {answer && <WorkedAnswer>{explanation[mode]}</WorkedAnswer>}
    </ExerciseCard>;
}

export function VectorSumLengthGeneralizeTask({data, answer}: Props) {
    const a = data.first.magnitude, b = data.second.magnitude;
    const bent = [arrow(data.first.components, 'v', 'first'), arrow(data.sum.components, 'w', 'second', data.first.components),
        arrow(data.sum.components, 'v + w', 'result')];
    const straight = [arrow([a, 0], 'v', 'first'), arrow([a + b, 0], 'w', 'second', [a, 0]),
        arrow([a + b, 0], 'v + w', 'result')];
    const opposite = [arrow([a, 0], 'v', 'first'), arrow([a - b, 0], 'w', 'second', [a, 0]),
        arrow([a - b, 0], 'v + w', 'result')];
    const rows = [
        {name: 'Same direction', arrows: straight, length: a + b},
        {name: 'Bent path', arrows: bent, length: data.sum.magnitude},
        {name: 'Opposite directions', arrows: opposite, length: Math.abs(a - b)}
    ];
    return <ExerciseCard title="Compare lengths in vector sums">
        <p>In each diagram, the two addends have lengths {a} and {b}. Compare the length of the resultant with their sum.
            When are the two lengths equal?</p>
        <div className="grid grid-cols-3 gap-3">
            {rows.map(({name, arrows, length}) => <section key={name}>
                <h2 className="font-semibold">{name}</h2><ArrowDiagram arrows={arrows} extent={a + b + 1.5} />
                <p>Resultant length {rounded(length)}</p>
            </section>)}
        </div>
        {answer && <WorkedAnswer>
            <p>The resultant is the straight displacement between the first tail and final tip. The head-to-tail path has length {a + b}.</p>
            <p>The straight displacement is no longer than the path. Lengths are equal for same-direction nonzero addends.
                A bent path or opposite-direction path gives a strictly shorter resultant.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}

export function VectorPolarResultantComputeTask({data, answer}: Props) {
    const {first, second, sum} = data;
    return <ExerciseCard title="Find the resultant magnitude and direction">
        <p>Vector v has magnitude {first.magnitude} and direction {first.angle}°.
            Vector w has magnitude {second.magnitude} and direction {second.angle}°.</p>
        <p>Angles are measured counterclockwise from the positive horizontal axis. Draw the sum, then report its
            magnitude and direction to the nearest hundredth in the correct quadrant.</p>
        {answer && <WorkedAnswer>
            <ArrowDiagram arrows={[arrow(first.components, 'v', 'first'), arrow(sum.components, 'translated w', 'copy', first.components),
                arrow(sum.components, 'v + w', 'result')]} />
            <p>Use horizontal component length × cos(angle) and vertical component length × sin(angle).
                This gives v ≈ {pair(first.components)} and w ≈ {pair(second.components)}.</p>
            <p>Add corresponding components to get v + w ≈ {pair(sum.components)}.
                Use the exact components in the magnitude and use both signs to select the angle.</p>
            <p>Magnitude ≈ {rounded(sum.magnitude)}. Direction ≈ {rounded(sum.angle) % 360}°.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}

export function VectorSubtractionInverseExplainTask({data, answer}: Props) {
    const v = data.first.components, w = data.second.components;
    return <ExerciseCard title="Explain subtraction as adding the opposite vector">
        <ArrowDiagram arrows={[arrow(v, 'v', 'first'), arrow(w, 'w', 'second')]} />
        <p>Draw −w. Explain why adding −w to v gives v − w, using the additive inverse of w.</p>
        {answer && <WorkedAnswer>
            <ArrowDiagram arrows={[arrow(w, 'w', 'second'), arrow(data.opposite, '−w', 'copy'),
                arrow(v, 'v', 'first'), arrow(data.difference.components, 'v + (−w)', 'result')]} />
            <p>The vectors w and −w have the same length and opposite directions, so w + (−w) = 0.</p>
            <p>Adding w to v + (−w) gives v. The displacement that does this is v − w, so v − w = v + (−w).</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}
