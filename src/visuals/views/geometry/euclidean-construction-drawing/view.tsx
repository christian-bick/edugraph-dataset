import {createRoot} from 'react-dom/client';
import type {
    ConstructionKind,
    ConstructionStep,
    EuclideanConstructionProblem
} from '../../../../types/euclidean-construction-problems.ts';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {ConstructionDiagram} from './diagram.tsx';
import {EuclideanConstructionDrawingViewSchema, type EuclideanConstructionDrawingViewConfig as Config} from './spec.ts';
import '../../../../tailwind.css';

const id = 'euclidean-construction-drawing';
type Medium = NonNullable<Config['medium']>;
const tasks: Record<ConstructionKind, readonly [string, string, string]> = {
    incircle: [
        'Construct the incircle',
        'Construct the circle tangent to all three sides of triangle ABC. Show how you locate its center and obtain its radius.',
        'The internal bisectors meet at I, equally far from the three sides. Circle ω has that common distance as its radius.'
    ],
    circumcircle: [
        'Construct the circumcircle',
        'Construct the circle through all three vertices of triangle ABC. Retain the construction that locates its center.',
        'O is equidistant from A, B and C because it belongs to both perpendicular bisectors. Circle ω passes through all three vertices.'
    ],
    'exterior-tangent': [
        'Construct a tangent',
        'P is outside circle Γ, which has center O and passes through A. Construct one tangent line from P and mark the right angle at the point of contact.',
        'T lies on the circle with diameter OP, so ∠OTP is a right angle. Line PT is perpendicular to radius OT at T and is tangent to Γ. The other intersection U also gives a tangent.'
    ],
    'inscribed-triangle': [
        'Inscribe an equilateral triangle',
        'The given circle Γ has center O and passes through A. Construct an equilateral triangle with A as one vertex. Show how you located the other vertices.',
        'The three vertices divide the circle into equal arcs of 120°. Their corresponding chords satisfy AC = CE = EA.'
    ],
    'inscribed-square': [
        'Inscribe a square',
        'The given circle Γ has center O and passes through A. Construct a square with A as one vertex. Show how you located the other vertices.',
        'The endpoints of two perpendicular diameters are spaced 90° apart. Joining them in order gives a square.'
    ],
    'inscribed-hexagon': [
        'Inscribe a regular hexagon',
        'The given circle Γ has center O and passes through A. Construct a regular hexagon with A as one vertex. Show how you located the other vertices.',
        'The six vertices are spaced 60° apart. Each side is a chord equal in length to the radius.'
    ],
    'copy-segment': [
        'Copy a segment',
        'Copy segment AB onto ray OT, starting at O. Mark the transferred length.',
        'OX = AB.'
    ],
    'copy-angle': [
        'Copy an angle',
        'Copy ∠AOB at P with PT as its first ray. Place the new opening below PT and mark the equal angles.',
        '∠QPR = ∠AOB. Equal radii and equal chords determine the same opening.'
    ],
    perpendicular: [
        'Construct a perpendicular',
        'Line ℓ passes through A and B. Construct its perpendicular through P and mark the right angle.',
        'The constructed line contains P and meets AB at a right angle.'
    ],
    parallel: [
        'Construct a parallel',
        'Line ℓ passes through A and B. Construct the line through P parallel to ℓ. Mark the parallel lines.',
        'The resulting line through P is parallel to AB.'
    ],
    'perpendicular-bisector': [
        'Construct the perpendicular bisector',
        'Construct the full perpendicular bisector of AB. Mark its intersection and right angle.',
        'The constructed line contains the midpoint M, is perpendicular to AB and consists of points equidistant from A and B.'
    ],
    'segment-midpoint': [
        'Bisect a segment',
        'Construct the midpoint of AB and mark the two equal segment lengths.',
        'M lies on AB and AM = MB.'
    ],
    'angle-bisector': [
        'Bisect an angle',
        'Construct the interior bisector of ∠AOB. Mark the two equal angles.',
        'The interior ray from O divides ∠AOB into two equal angles.'
    ]
};
function describe(step: ConstructionStep, medium: Medium) {
    if (step.kind === 'circle') {
        const [a, b] = step.span;
        return medium === 'software'
            ? `${step.id} = Circle(center ${step.center}, radius ${a}${b}).`
            : `Set the compass opening to ${a}${b}. Draw arc ${step.id} centered at ${step.center}.`;
    }
    if (step.kind === 'intersection') {
        const names = step.points.join(' and '),
            [first, second] = step.on;
        const selection =
            step.selection === 'opposite-side-of-BP-from-A'
                ? ' on the opposite side of BP from A'
                : step.selection === 'below-target-ray'
                  ? ' below ray PT'
                  : step.selection === 'other-than-O'
                    ? ' away from O'
                    : '';
        return medium === 'software'
            ? `Intersect ${first} with ${second} to obtain ${names}${selection}.`
            : `Mark ${names} where ${first} meets ${second}${selection}.`;
    }
    if (step.kind === 'fold') {
        const a = step.align;
        const action =
            'points' in a
                ? `bring point ${a.points[0]} onto ${a.points[1]}`
                : 'throughPoints' in a
                  ? `crease through both ${a.throughPoints[0]} and ${a.throughPoints[1]}`
                  : a.strokes[0] === a.strokes[1]
                    ? `fold through ${a.through} so the two directions of ${a.strokes[0]} superimpose`
                    : `fold through ${a.through}, laying ray ${a.strokes[0]} onto ray ${a.strokes[1]}`;
        const images = step.images.map(([p, q]) => `mark ${q} where ${p} lands`).join(' and ');
        return `For crease ${step.id}, ${action}. ${images ? 'Before unfolding, ' + images + '.' : 'Unfold and mark the crease.'}`;
    }
    return `Draw ${step.kind} ${step.id} through ${step.through[0]} and ${step.through[1]}.`;
}
function finish(data: EuclideanConstructionProblem) {
    if (data.result === 'exterior-tangent') return 'Draw the tangent line PT through P and T.';
    if (data.result.startsWith('inscribed-')) {
        const cycle = [...data.resultPoints, data.resultPoints[0]].join('–');
        const orientation = data.result === 'inscribed-hexagon' ? 'Label B and C on the same side of diameter AD. ' : '';
        return (
            orientation +
            (data.method === 'fold'
                ? `Crease through each successive pair in cyclic order ${cycle}. Trace the sides.`
                : `Join successive vertices in cyclic order ${cycle}.`)
        );
    }
    if (data.result === 'copy-segment') return 'Trace the segment from O to X.';
    if (data.result === 'copy-angle') return 'Draw ray PR to complete the copy.';
    if (data.result === 'angle-bisector')
        return data.method === 'fold' ? 'Trace the crease ray from O inside the given angle.' : 'Draw ray OD.';
    if (data.result === 'parallel')
        return data.method === 'fold'
            ? 'Trace the second crease through P. It is perpendicular to the first crease.'
            : 'Draw line PQ. In ABQP the opposite sides have equal lengths, so it is a parallelogram.';
    return '';
}
function instructions(data: EuclideanConstructionProblem, medium: Medium): string[] {
    if (data.result === 'copy-segment' && medium === 'paper') return [
        'For crease k, bring A onto O. Mark Y where B lands, then unfold. The folded image of AB is OY.',
        'Crease through O and Y, then unfold. Use the part of this crease from O toward Y as a guide ray.',
        'For crease h, fold through O to lay ray OY onto ray OT, pointing toward T. Mark X where Y lands, then unfold.',
        'Trace segment OX on the target ray.'
    ];
    if (data.result === 'incircle') {
        const circles = medium === 'software' ? 'circles' : 'compass arcs';
        return [
            `Draw a circle centered at A through C. Mark E where it cuts AB. Using radius AC, intersect ${circles} centered at E and C at A and U. Draw bisector ray AU.`,
            `At B use radius BC. Mark F on BA. Intersect equal ${circles} centered at F and C at B and V. Draw bisector ray BV and mark I where it meets AU.`,
            `Extend AB. A circle centered at I through A meets that line again at K. Using radius AI, intersect ${circles} centered at A and K at I and J. Line IJ meets AB at H.`,
            'Draw circle ω centered at I through H. Mark the perpendicular radius IH.'
        ];
    }
    if (data.result === 'circumcircle') {
        const circles = medium === 'software' ? 'circles' : 'compass arcs';
        return [
            `Draw equal ${circles} of radius AB centered at A and B. Connect their intersections D and E to form the perpendicular bisector of AB.`,
            `Using radius BC, intersect ${circles} centered at B and C at F and G. Draw line FG, the perpendicular bisector of BC.`,
            'Intersect DE and FG at O. Draw circle ω centered at O through A. Mark the equal radii OA, OB and OC.'
        ];
    }
    const steps = data.steps.map(step => {
        if (data.result === 'inscribed-triangle' && step.kind === 'circle' && step.center === 'D') {
            return medium === 'software'
                ? `Draw circle ${step.id} with center D through O. Its radius DO equals the given radius OA.`
                : `Set the compass opening to DO and draw arc ${step.id} centered at D through O. DO and OA are radii of Γ.`;
        }
        return describe(step, medium);
    });
    return [...steps, finish(data)].filter(Boolean);
}
const contexts = {
    instruments: 'Use an unmarked straightedge and compass. Retain the construction arcs.',
    software: 'Use the geometry tools for points, lines, circles and intersections. Retain the dependency history.',
    paper: 'Use the marked sheet as folding paper. Align the given features, crease and unfold. Retain your creases.'
};
function foldingDimensions(data: EuclideanConstructionProblem) {
    if (data.method !== 'fold' || (data.result !== 'segment-midpoint' && data.result !== 'inscribed-square')) return;
    const midpoint = data.result === 'segment-midpoint';
    const a = data.points.A!, other = data.points[midpoint ? 'B' : 'O']!;
    // Rotation preserves the given length; discard floating-point noise from the rotated coordinates.
    const length = Number(Math.hypot(a.x - other.x, a.y - other.y).toFixed(8));
    return midpoint
        ? {given: `Segment AB is ${length} units long.`, conclusion: `Each half is ${length / 2} units long.`}
        : {given: `Circle Γ has radius OA = ${length} units.`, conclusion: `Both diagonals of the square are diameters of Γ, each ${2 * length} units long.`};
}

export function EuclideanConstructionDrawingTask({
    data,
    medium,
    answer
}: {
    data: EuclideanConstructionProblem;
    medium: Medium;
    answer: boolean;
}) {
    validateProblemData(id, data, ['result', 'method', 'points', 'givenPoints', 'steps', 'marks']);
    if (!data.givenStrokes?.length && !data.givenCircles?.length)
        throw new ViewValidationError(id, 'Supply the given lines, segments, rays or circles.');
    if (!tasks[data.result] || !contexts[medium] || (medium === 'paper') !== (data.method === 'fold'))
        throw new ViewValidationError(id, 'Supply a compatible construction and tool medium.');
    const [title, prompt, result] = tasks[data.result];
    const dimensions = foldingDimensions(data);
    return (
        <ExerciseCard title={title}>
            <p>{dimensions && dimensions.given + ' '}{prompt}</p>
            <p className="text-sm font-semibold text-slate-700">{contexts[medium]}</p>
            <ConstructionDiagram data={data} answer={answer} paper={medium === 'paper'} />
            {answer && (
                <WorkedAnswer>
                    <p className="font-semibold">
                        {medium === 'software'
                            ? 'Construction history'
                            : medium === 'paper'
                              ? 'Fold sequence'
                              : 'Construction steps'}
                    </p>
                    <ol className="ml-5 list-decimal space-y-0.5 text-sm">
                        {instructions(data, medium).map((text, i) => (
                            <li key={i}>{text}</li>
                        ))}
                    </ol>
                    <p>
                        {data.result === 'copy-segment' && medium === 'paper'
                            ? 'The first fold gives OY = AB. The last fold fixes O and carries Y to X, so OX = OY = AB.'
                            : data.result === 'copy-angle' && medium === 'paper'
                            ? '∠QPR = ∠AOB because the fold carries both rays onto the two copied rays.'
                            : result}{dimensions && ' ' + dimensions.conclusion}
                    </p>
                </WorkedAnswer>
            )}
        </ExerciseCard>
    );
}
const View = withConfig(
    EuclideanConstructionDrawingViewSchema,
    ({payload, config}: {payload: ViewRenderPayload<typeof id>; config: Config}) => {
        if (!config.medium) throw new ViewValidationError(id, 'Choose a tool medium.');
        return (
            <EuclideanConstructionDrawingTask
                data={payload.problem.data}
                medium={config.medium}
                answer={payload.isSolutionView}
            />
        );
    }
);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined')
    window.renderView = (payload: ViewRenderPayload<typeof id>) => {
        const container = document.getElementById('view');
        if (!container) return;
        root ??= createRoot(container);
        root.render(<View payload={payload} />);
    };
