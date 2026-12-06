import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isFunctionGraphsProblem} from '../../../../types/problem-guards/grade-08-functions-statistics.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {CoordinatePlot, equationText, ExerciseCard, WorkedAnswer} from '../../grade-08-quantitative-display.tsx';
import {AffineRuleGraphInterpretationViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'affine-rule-graph-interpretation';

export function AffineRuleGraphInterpretationCore({payload}: {
    payload: ViewRenderPayload<typeof VIEW_ID>;
}) {
    const {data} = payload.problem;
    if (!isFunctionGraphsProblem(data)) throw new ViewValidationError(VIEW_ID, 'The problem data does not satisfy its mathematical contract.');
    if (data.relation.kind !== 'affine') throw new ViewValidationError(VIEW_ID, 'Expected one affine rule.');
    const {slope, intercept, points, direction} = data.relation.rule;
    return <ExerciseCard title="Why is the graph a straight line?">
        <p>The graph shows the rule <strong>{equationText(slope, intercept)}</strong>. Explain how equal input steps affect the output and how this produces the displayed line.</p>
        <CoordinatePlot scalePoints={points} points={points} line={points} />
        {payload.isSolutionView && <WorkedAnswer>
            Each increase of 2 in x gives the same output change, {2 * slope}. The repeated rise per unit run is {slope}.
            The line is {direction} and passes through (0, {intercept}).
        </WorkedAnswer>}
    </ExerciseCard>;
}

export const AffineRuleGraphInterpretation = withConfig(AffineRuleGraphInterpretationViewSchema, AffineRuleGraphInterpretationCore);
let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<AffineRuleGraphInterpretation payload={payload} />);
    };
}
