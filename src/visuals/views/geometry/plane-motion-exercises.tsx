import type {ReactNode} from 'react';
import type {PlaneTransformationProblem} from '../../../types/problems.ts';
import {ViewValidationError} from '../../helpers/validation.ts';
import {GeometryExercise} from './geometry-exercise-layout.tsx';
import {DilationExperiment} from './dilation-experiment.tsx';
import {coordinateRule, describeMotion, explainCoordinateEffect, MotionDiagram, pointList} from './plane-motion-rendering.tsx';

const round = (value: number) => Number(value.toFixed(2));
type ExerciseMode = 'experiment' | 'criterion' | 'sequence' | 'coordinates';

const experiments = {
    line: ['Do the transformed points still form a line?', 'Check that the image points lie on one straight line in both trials.'],
    segment: ['Does the motion preserve segment length?', 'Measure each segment using the unit grid.'],
    angle: ['Does the motion preserve angle measure?', 'Estimate each angle in degrees with the 45° and 90° grid directions as references.'],
    parallel: ['Do the parallel lines stay parallel?', 'Compare the rise and run of both image lines using the grid.']
} as const;

export function PlaneMotionExercise({data, answer, mode, degreeReference = false}: {
    data: PlaneTransformationProblem;
    answer: boolean;
    mode: ExerciseMode;
    degreeReference?: boolean;
}) {
    const {relation, trials, kind} = data;
    const [trial] = trials;
    if (kind !== 'plane-transformation-relations' || !trial || !trial.motions.length || !trial.stages.length) {
        throw new ViewValidationError('plane-transformation-relations', 'Expected a plane figure with its ordered transformation images.');
    }
    if (mode === 'experiment') {
        if (trial.dilationEvidence) return <DilationExperiment data={data} answer={answer}/>;
        if (relation !== 'line' && relation !== 'segment' && relation !== 'angle' && relation !== 'parallel') {
            throw new ViewValidationError('plane-transformation-experiment', 'Expected a line, segment, angle or parallel-line trial.');
        }
        if (degreeReference !== (relation === 'angle')) {
            throw new ViewValidationError('plane-transformation-experiment', 'Degree marks require angle trials.');
        }
        const [claim, method] = experiments[relation];
        const solution = relation === 'line' ? 'The image points are collinear in both trials. The bidirectional markings show that the images extend as lines.'
            : relation === 'parallel' ? 'The two images in each trial have matching directions and remain on distinct lines, so they are parallel.'
            : 'Each pair has equal measures, so these trials support preservation.';
        return <GeometryExercise prompt={`${claim} ${method} State whether the trials support the claim.`}
            solution={answer && <p>{solution}</p>}>
            <div className="space-y-3">
                {trials.map(({motions, stages, correspondingMeasures}, index) => {
                    const [motion] = motions;
                    const [before, after] = stages;
                    const maxCoordinate = Math.max(1, ...[...before!, ...after!].flat().map(Math.abs));
                    const maxVertex = degreeReference ? Math.max(1, ...[before![1]!, after![1]!].flat().map(Math.abs)) : 1;
                    const unit = Math.min(14, 86 / maxCoordinate, 57 / maxVertex);
                    const mirror = motion!.kind === 'reflection' ? motion!.axis : undefined;
                    return <section key={index} className="space-y-2 rounded-lg border border-slate-200 p-2 text-sm">
                        <h2 className="font-semibold">Trial {index + 1} · {describeMotion(motion!)}</h2>
                        <div className="mx-auto flex max-w-[480px] gap-4">
                            <MotionDiagram points={before!} shape={relation} label="Before" unit={unit} mirror={mirror} showDegrees={degreeReference}/>
                            <MotionDiagram points={after!} shape={relation} label="After" unit={unit} mirror={mirror} showDegrees={degreeReference}/>
                        </div>
                        {answer && (relation === 'segment' || relation === 'angle') && <p>
                            Original {round(correspondingMeasures[0]!)}{relation === 'angle' ? '°' : ' units'}
                            {' = '} image {round(correspondingMeasures[1]!)}{relation === 'angle' ? '°' : ' units'}
                        </p>}
                        {(relation === 'line' || relation === 'parallel') && <div className="grid grid-cols-2 gap-4">
                            <p><strong>Before.</strong> {pointList(before!)}</p>
                            <p><strong>After.</strong> {pointList(after!)}</p>
                        </div>}
                    </section>
                })}
            </div>
        </GeometryExercise>;
    }
    const [first] = trial.stages;
    const last = trial.stages.at(-1)!;
    const steps = trial.motions.map(describeMotion);
    const dilation = trial.motions.find(motion => motion.kind === 'dilation');
    let prompt: string;
    let stages: readonly {points: typeof first; label: string}[];
    let worked: ReactNode;
    if (mode === 'coordinates') {
        if (relation !== 'coordinates') throw new ViewValidationError('plane-transformation-coordinate-effects', 'Expected a coordinate transformation.');
        prompt = `${steps[0]}. Describe the coordinate rule and verify it at all three labeled vertices.`;
        stages = [{points: first!, label: 'Original figure'}, ...(answer ? [{points: last, label: 'Image figure'}] : [])];
        worked = <>
            <p>{explainCoordinateEffect(trial.motions[0]!)}</p>
            <p className="font-semibold">{coordinateRule(trial.motions[0]!)}</p>
            <p>Image coordinates: {pointList(last)}</p>
        </>;
    } else {
        if (relation !== 'congruence' && relation !== 'similarity') {
            throw new ViewValidationError('plane-transformation-relations', 'Expected a congruence or a similarity.');
        }
        const name = dilation ? 'similar' : 'congruent';
        const ratio = <p>
            {dilation
                ? `Corresponding sides have the same ratio. Image AB / original AB = ${round(trial.correspondingMeasures.at(-1)!)} / ${round(trial.correspondingMeasures[0]!)} = ${dilation.scale}. The angles stay equal.`
                : 'Every step preserves corresponding lengths and angles. The final vertices coincide with their corresponding image vertices.'}
        </p>;
        if (mode === 'sequence') {
            prompt = `The triangles are ${name}. Use ${trial.motions.map(motion => motion.kind).join(', ')} to describe a sequence taking the original onto its image. Give the parameters of each step.`;
            stages = [{points: first!, label: 'Original'}, {points: last, label: 'Image'}];
            worked = <>
                <ol className="list-decimal pl-5">{steps.map(step => <li key={step}>{step}</li>)}</ol>
                <p>Vertex A follows {trial.stages.map(points => `(${points[0]!.join(', ')})`).join(' → ')}.</p>
                {ratio}
            </>;
        } else {
            prompt = `Explain how the labeled steps show that the original and final triangles are ${name}.`;
            stages = trial.stages.map((points, index) => ({points, label: index === 0 ? 'Original' : `Stage ${index}`}));
            worked = <>
                {trial.stages.slice(1).map((points, index) => <p key={index}>
                    Stage {index + 1} image vertices: {pointList(points)}.
                </p>)}
                {ratio}
            </>;
        }
    }
    const bound = Math.max(1, ...trial.stages.flatMap(points => points.flat().map(Math.abs)));
    const unit = Math.min(20, 94 / Math.ceil(bound));
    return <GeometryExercise prompt={prompt} solution={answer && worked}>
        {mode === 'criterion' && <ol className="list-decimal pl-5 text-sm">{steps.map(step => <li key={step}>{step}</li>)}</ol>}
        <div className={stages.length > 3 ? 'grid grid-cols-3 gap-3'
            : stages.length === 1 ? 'mx-auto max-w-[440px]' : 'flex gap-3'}>
            {stages.map(({points, label}) => <MotionDiagram key={label} points={points!} shape="polygon" label={label} unit={unit}/>)}
        </div>
        {mode === 'coordinates' && <p>{pointList(first!)}</p>}
        {mode === 'sequence' && <div className="grid grid-cols-2 gap-3 text-sm">
            <p><strong>Original.</strong> {pointList(first!)}</p>
            <p><strong>Image.</strong> {pointList(last)}</p>
        </div>}
    </GeometryExercise>;
}
