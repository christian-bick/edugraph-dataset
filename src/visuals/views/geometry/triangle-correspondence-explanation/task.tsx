import type {TriangleSimilarityCorrespondenceProblem} from '../../../../types/problems.ts';
import {validateProblemData} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {describeMotion, formatPoint, MotionDiagram} from '../plane-motion-rendering.tsx';

export function TriangleCorrespondenceExplanationTask({
    data,
    answer
}: {
    data: TriangleSimilarityCorrespondenceProblem;
    answer: boolean;
}) {
    validateProblemData('triangle-correspondence-explanation', data, [
        'source',
        'image',
        'imageNames',
        'scale',
        'rigidMotion',
        'sideLengths'
    ]);
    const {source, image, imageNames, scale, rigidMotion, sideLengths} = data;
    const unit = Math.min(22, Math.floor(92 / Math.max(...[...source, ...image].flat().map(Math.abs))));
    const sides = ['AB', 'BC', 'CA'],
        imageSides = imageNames.map((name, i) => name + imageNames[(i + 1) % 3]);
    return (
        <ExerciseCard title="Explain the correspondence">
            <p>
                Dilate triangle ABC about the origin by a factor of {scale}. Then apply a rigid motion:{' '}
                {describeMotion(rigidMotion).toLowerCase()}. The final triangle is drawn on the same scale.
            </p>
            <div className="flex gap-3">
                <MotionDiagram label="Original triangle" shape="polygon" points={source} unit={unit} />
                <MotionDiagram label="Final image" shape="polygon" points={image} unit={unit} names={imageNames} />
            </div>
            <p>
                {source.map((p, i) => 'ABC'[i] + ' ' + formatPoint(p)).join(' · ')}
                <br />
                {image
                    .map((p, i) => imageNames[i] + ' ' + formatPoint(p))
                    .sort()
                    .join(' · ')}
            </p>
            <p>
                Name every corresponding vertex, side and angle. Explain why all image-to-original side ratios agree and why
                every angle measure stays the same through both steps.
            </p>
            {answer && (
                <WorkedAnswer>
                    <p>
                        A maps to {imageNames[0]}, B to {imageNames[1]}, and C to {imageNames[2]}. The corresponding angles
                        are ∠A = ∠{imageNames[0]}, ∠B = ∠{imageNames[1]}, and ∠C = ∠{imageNames[2]}.
                    </p>
                    <p>
                        A dilation about the origin multiplies the displacement between any two vertices by {scale}. Each
                        side therefore keeps its direction and its length is multiplied by {scale}. Both rays at each vertex
                        keep their directions, preserving the angle between them.
                    </p>
                    <p>
                        The following rigid motion preserves lengths and angles. The three final ratios are{' '}
                        {sides
                            .map(
                                (side, i) =>
                                    imageSides[i] +
                                    '/' +
                                    side +
                                    ' = ' +
                                    scale * sideLengths[i]! +
                                    '/' +
                                    sideLengths[i] +
                                    ' = ' +
                                    scale
                            )
                            .join(', ')}
                        .
                    </p>
                </WorkedAnswer>
            )}
        </ExerciseCard>
    );
}
