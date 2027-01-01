import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {LabeledTriangle} from '../right-triangle-ratio-tasks.tsx';
import {RightTriangleRatioMeasureViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'right-triangle-ratio-measure';
const vertexSides = {adjacent: 'AB', opposite: 'BC', hypotenuse: 'AC'} as const;
const ratios = {
    sine: ['sin', 'opposite', 'hypotenuse'], cosine: ['cos', 'adjacent', 'hypotenuse'],
    tangent: ['tan', 'opposite', 'adjacent']
} as const;

export function RightTriangleRatioMeasureCore({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const {problem: {data}, isSolutionView} = payload;
    if (!data || !Object.hasOwn(ratios, data.ratio) || (data.requestedMeasure !== 'angle' && data.requestedMeasure !== 'length')
        || ![data.opposite, data.adjacent, data.hypotenuse].every(side => side?.radicand === 1 && side.coefficient > 0)
        || !Number.isFinite(data.angleDegrees) || data.angleDegrees <= 0 || data.angleDegrees >= 90) {
        throw new ViewValidationError(VIEW_ID, 'Expected one right triangle with an unknown side or angle and compatible givens.');
    }
    const [ratio, numerator, denominator] = ratios[data.ratio];
    const angle = data.requestedMeasure === 'angle';
    const angleGiven = Number(data.angleDegrees.toFixed(2));
    const ratioLength = data[denominator].coefficient;
    const unknownLength = data[numerator].coefficient;
    const labels = {...vertexSides};
    const sideLabels = {...labels, [denominator]: `${ratioLength} cm`,
        [numerator]: angle ? `${unknownLength} cm` : isSolutionView ? `x ≈ ${unknownLength.toFixed(1)} cm` : 'x'};
    return <ExerciseCard title={angle ? 'Find the marked angle' : 'Find the marked side length'}>
        <p>Identify the opposite side, adjacent leg and hypotenuse relative to A. Choose a ratio and calculate
            {angle ? ' θ to the nearest tenth of a degree.' : ' x to the nearest tenth of a centimetre.'}</p>
        <LabeledTriangle data={data} sideLabels={sideLabels} label={angle ? 'θ' : `${angleGiven}°`} />
        {isSolutionView && <WorkedAnswer>
            <p>BC is opposite the angle at A. AB is the adjacent leg and AC is the hypotenuse.</p>
            <p>Use {ratio} because it relates the {numerator} to the {denominator}.</p>
            {angle ? <p>{ratio} θ = {unknownLength}/{ratioLength}, so θ = {ratio}<sup>−1</sup>({unknownLength}/{ratioLength})
                {' '}≈ {data.angleDegrees.toFixed(1)}°.</p>
                : <p>{ratio}({angleGiven}°) = x/({ratioLength} cm), so x = ({ratioLength} cm) × {ratio}({angleGiven}°)
                    {' '}≈ {unknownLength.toFixed(1)} cm.</p>}
        </WorkedAnswer>}
    </ExerciseCard>;
}

const View = withConfig(RightTriangleRatioMeasureViewSchema, RightTriangleRatioMeasureCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
