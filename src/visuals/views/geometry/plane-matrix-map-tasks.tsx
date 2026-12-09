import type {PlaneMatrixMapProblem} from '../../../types/problems.ts';
import {ExerciseCard, WorkedAnswer} from '../quantitative-display.tsx';
import {MatrixDisplay, signedOperand} from '../operations/matrix-rendering.tsx';
import {formatPoint, MotionDiagram} from './plane-motion-rendering.tsx';

type Props = {data: PlaneMatrixMapProblem; answer: boolean};
const labels = ['A', 'B', 'C', 'D'] as const;

function PlaneMatrixFigures({data, answer}: Props) {
    const {original, image, determinant} = data;
    const unit = Math.min(20, 92 / Math.max(4, ...[...original, ...image].flat().map(Math.abs)));
    const points = new Map<string, {coordinate: PlaneMatrixMapProblem['image'][number]; names: string[]}>();
    for (const [index, coordinate] of image.entries()) {
        const key = coordinate.join(',');
        const name = labels[index] + '′';
        const previously = points.get(key);
        if (previously) previously.names.push(name);
        else points.set(key, {coordinate, names: [name]});
    }
    const imagePoints = [...points.values()];
    if (determinant === 0) imagePoints.sort((first, second) =>
        first.coordinate[0] - second.coordinate[0] || first.coordinate[1] - second.coordinate[1]);
    return <div className="flex items-start gap-4">
        <MotionDiagram points={original} names={labels.slice(0, original.length)} unit={unit} shape="polygon" label="Original figure" />
        {answer && <MotionDiagram points={imagePoints.map(point => point.coordinate)}
            names={imagePoints.map(point => point.names.join(', '))} unit={unit}
            shape={determinant === 0 ? 'segment' : 'polygon'} label="Image of the figure" />}
    </div>;
}

export function MatrixPlaneImageDrawTask({data, answer}: Props) {
    return <ExerciseCard title="Draw the image of the figure under the matrix map">
        <p>Use T(v) = Av for every vertex, with <i>A</i> = <MatrixDisplay entries={data.matrix} label="Matrix of the plane map" />.</p>
        <PlaneMatrixFigures data={data} answer={answer} />
        <p>Calculate the image of every labeled vertex, plot the images on axes and draw the transformed figure.</p>
        {answer && <WorkedAnswer>
            <p>Multiply the matrix by each vertex written as a column of coordinates.</p>
            {data.original.map((point, index) => <p key={labels[index]}>
                {labels[index]}{formatPoint(point)} maps to {labels[index]}′{formatPoint(data.image[index]!)}.
            </p>)}
            <p>{data.determinant === 0 ? 'The image collapses to a line segment. Any coincident labels mark the same point.'
                : 'Connect consecutive image vertices in the original order.'}</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}

export function MatrixPlaneAreaInterpretTask({data, answer}: Props) {
    const [[a, b], [c, d]] = data.matrix;
    return <ExerciseCard title="Find the image area using the determinant">
        <p>The original figure has area {data.originalArea} square units. Its vertex coordinates are mapped by
            <i> A</i> = <MatrixDisplay entries={data.matrix} label="Matrix of the plane map" />.</p>
        <PlaneMatrixFigures data={data} answer={answer} />
        <p>Find and interpret the area factor. What is the image’s area?</p>
        {answer && <WorkedAnswer>
            <p>det A = {signedOperand(a)} · {signedOperand(d)} − {signedOperand(b)} · {signedOperand(c)} = {data.determinant}.</p>
            <p>The area factor is |det A| = {Math.abs(data.determinant)}, so the image area is
                {' '}{data.originalArea} · {Math.abs(data.determinant)} = {data.imageArea} square units.</p>
            <p>{data.determinant === 0 ? 'The singular map collapses the figure to a segment with zero area.'
                : data.determinant < 0 ? 'The negative sign indicates reversed orientation. The area factor is positive.'
                    : 'The determinant is positive, so vertex orientation is preserved.'}</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}
