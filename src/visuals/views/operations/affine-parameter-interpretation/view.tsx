import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isSignedAffineQuantityProblem} from '../../../../types/problem-guards/grade-08-functions-statistics.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {ExerciseCard, WorkedAnswer} from '../../grade-08-quantitative-display.tsx';
import {AffineQuantityLabels, SignedAffineSource, describeRate} from '../signed-affine-quantity-display.tsx';
import {AffineParameterInterpretationViewSchema, type AffineParameterInterpretationViewConfig} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'affine-parameter-interpretation';
export function AffineParameterInterpretationCore({config, payload}: {config: AffineParameterInterpretationViewConfig; payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const {data} = payload.problem;
    if (!isSignedAffineQuantityProblem(data) || data.source !== 'signed-parameters' || !config.representation) {
        throw new ViewValidationError(VIEW_ID, 'Expected a signed affine relationship with table or graph evidence.');
    }
    const {relation, input, output, parameterWitness: {first, second}} = data;
    return <ExerciseCard title="Interpret the rate and initial value">
        <AffineQuantityLabels data={data} />
        <p>Use the shown relationship to explain what the rate of change and the value at x = 0 mean for these quantities.</p>
        <SignedAffineSource data={data} representation={config.representation} />
        {payload.isSolutionView && <WorkedAnswer>
            <p>Between ({first.x}, {first.y}) and ({second.x}, {second.y}), the output changes by {second.y - first.y} as the input increases by {second.x - first.x}.</p>
            <p>{describeRate(relation, output.unit, input.unit)}</p>
            <p>The displayed point (0, {relation.intercept}) means {output.name.toLowerCase()} starts at {relation.intercept} {output.unit}.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}

export const AffineParameterInterpretation = withConfig(AffineParameterInterpretationViewSchema, AffineParameterInterpretationCore);
let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<AffineParameterInterpretation payload={payload} />);
    };
}
