import type {PlaneTransformationProblem} from '../../../types/problems.ts';
import {CoordinatePlot, ExerciseCard, WorkedAnswer} from '../quantitative-display.tsx';
import {coordinateRule, describeMotion, formatPoint, MotionDiagram} from './plane-motion-rendering.tsx';

type Props = {data: PlaneTransformationProblem; answer: boolean};
const labels = ['A', 'B', 'C', 'D'] as const;
const frames = {
    line: 'line', segment: 'segment', angle: 'angle', parallel: 'parallel',
    coordinates: 'polygon', similarity: 'polygon', congruence: 'polygon', 'congruence-decision': 'polygon', symmetry: 'polygon'
} as const;

function MapDescription({data}: {data: PlaneTransformationProblem}) {
    const trial = data.trials[0]!;
    return <ol className={trial.motions.length === 1 ? '' : 'list-decimal pl-5'}>
        {trial.motions.map((motion, index) => <li key={index}>{describeMotion(motion)}.</li>)}
    </ol>;
}

function MapDiagrams({data, answer, blank}: Props & {blank?: boolean}) {
    const trial = data.trials[0]!;
    const source = trial.stages[0]!, image = trial.stages.at(-1)!;
    const unit = Math.min(20, 92 / Math.max(4, ...[...source, ...image].flat().map(Math.abs)));
    const names = labels.slice(0, source.length);
    const mirror = trial.motions.length === 1 && trial.motions[0]!.kind === 'reflection'
        ? trial.motions[0]!.axis : undefined;
    return <div className="flex items-start gap-4">
        <MotionDiagram points={source} shape={frames[data.relation]} unit={unit} names={names} label="Starting figure" mirror={mirror} />
        {answer && <MotionDiagram points={image} shape={frames[data.relation]} unit={unit} names={names.map(name => name + '′')}
            label="Image" mirror={mirror} />}
        {!answer && blank && <div className="min-w-0 flex-1">
            <p className="text-center font-semibold">Drawing space</p>
            <CoordinatePlot scalePoints={[...source, ...image].map(([x, y]) => ({x, y}))} xLabel="x" yLabel="y" />
        </div>}
    </div>;
}

function Correspondences({data}: {data: PlaneTransformationProblem}) {
    const [trial] = data.trials;
    return <ul className="list-disc pl-5">
        {trial!.stages[0]!.map((point, index) => <li key={labels[index]}>
            {labels[index]}{formatPoint(point)} maps to {labels[index]}′{formatPoint(trial!.stages.at(-1)![index]!)}.
        </li>)}
    </ul>;
}

export function PlaneMapRepresentationTask({data, answer}: Props) {
    const motion = data.trials[0]!.motions;
    return <ExerciseCard title="Represent the transformation">
        <p>Apply the given rule to each named point. Draw the image and label the input–output correspondences.</p>
        <ol className={motion.length === 1 ? '' : 'list-decimal pl-5'}>
            {motion.map((part, index) => <li key={index}>{coordinateRule(part)}</li>)}
        </ol>
        <MapDiagrams data={data} answer={answer} blank />
        {answer && <WorkedAnswer><Correspondences data={data} /></WorkedAnswer>}
    </ExerciseCard>;
}

export function PlanePointFunctionTask({data, answer}: Props) {
    return <ExerciseCard title="Describe the transformation as a function">
        <MapDescription data={data} />
        <MapDiagrams data={data} answer={answer} />
        <p>Name the domain and codomain of the map on the plane. Explain how any input point P, including an
            unmarked one, has a uniquely determined image T(P).</p>
        {answer && <WorkedAnswer>
            <p>The domain and codomain are both the whole plane. Apply the following coordinate rules in order to any P = (x, y).</p>
            {data.trials[0]!.motions.map((motion, index) => <p key={index}>{coordinateRule(motion)}</p>)}
            <p>Each rule determines the two coordinates of one output. Applying each rule in order still gives exactly one image.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}

export function RigidMotionImageDrawingTask({data, answer}: Props) {
    return <ExerciseCard title="Draw the transformed figure">
        <MapDescription data={data} />
        <p>Draw the complete image. Label each image vertex and connect the corresponding sides.</p>
        <MapDiagrams data={data} answer={answer} blank />
        {answer && <WorkedAnswer><Correspondences data={data} /></WorkedAnswer>}
    </ExerciseCard>;
}

export function RigidMotionImageCorrespondenceTask({data, answer}: Props) {
    return <ExerciseCard title="Find the images of the named points">
        <MapDescription data={data} />
        <MapDiagrams data={data} answer={answer} />
        <p>Use the motion as described. Give the coordinates of the image of each labeled point.</p>
        {answer && <WorkedAnswer><Correspondences data={data} /></WorkedAnswer>}
    </ExerciseCard>;
}

export function RigidMotionImagePredictionTask({data, answer}: Props) {
    const trial = data.trials[0]!;
    const image = trial.stages.at(-1)!;
    return <ExerciseCard title="Predict a vertex position">
        <MapDescription data={data} />
        <MapDiagrams data={data} answer={answer} />
        <p>Predict where A′ lies without drawing the image. Explain the effect of the stated motion on its location.</p>
        {answer && <WorkedAnswer>
            <p>Start from A{formatPoint(trial.stages[0]![0]!)}.</p>
            {trial.motions.map((motion, index) => <p key={index}>
                {describeMotion(motion)}. The new position is {formatPoint(trial.stages[index + 1]![0]!)}.
            </p>)}
            <p>Therefore the image point is A′{formatPoint(image[0]!)}.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}

export function PlaneTransformationDecisionTask({data, answer}: Props) {
    const trial = data.trials[0]!;
    const motions = trial.motions;
    const source = trial.stages[0]!, image = trial.stages.at(-1)!;
    const norm = (a: readonly [number, number], b: readonly [number, number]) => (b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2;
    const shortest = (points: typeof source) => Math.min(...points.flatMap((p, index) =>
        points.slice(index + 1).map(q => norm(p, q))));
    const congruent = !motions.some(motion => motion.kind === 'dilation');
    const unit = Math.min(20, 92 / Math.max(4, ...[...source, ...image].flat().map(Math.abs)));
    const names = labels.slice(0, source.length);
    return <ExerciseCard title="Decide whether the figures are congruent">
        <p>Do the two figures admit a rigid alignment? Give a rigid motion or sequence, or identify a distance
            that rules out every such alignment.</p>
        <div className="flex items-start gap-4">
            <MotionDiagram points={source} shape={frames[data.relation]} unit={unit} names={names} label="First figure" />
            <MotionDiagram points={image} shape={frames[data.relation]} unit={unit} names={names.map(name => name + '′')} label="Second figure" />
        </div>
        {answer && <WorkedAnswer>{congruent ? <>
            <p>The figures are congruent. Apply these rigid motions to align them in the shown order.</p>
            <MapDescription data={data} />
        </> : <p>The smallest squared distance between distinct labeled points is {shortest(source)} in the first
            figure and {shortest(image)} in the second. A rigid alignment preserves all vertex distances,
            so these figures are noncongruent.</p>}</WorkedAnswer>}
    </ExerciseCard>;
}
