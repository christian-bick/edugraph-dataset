import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isFunctionGraphsProblem} from '../../../../types/problem-guards/grade-08-functions-statistics.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {CoordinatePlot, ExerciseCard, WorkedAnswer} from '../../grade-08-quantitative-display.tsx';
import {FunctionQualitativeSketchViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'function-qualitative-sketch';

export function FunctionQualitativeSketchCore({payload}: {
    payload: ViewRenderPayload<typeof VIEW_ID>;
}) {
    const {data} = payload.problem;
    if (!isFunctionGraphsProblem(data)) throw new ViewValidationError(VIEW_ID, 'The problem data does not satisfy its mathematical contract.');
    if (data.relation.kind !== 'piecewise') throw new ViewValidationError(VIEW_ID, 'Expected connected graph intervals.');
    const {segments} = data.relation;
    const points = [segments[0]!.start, ...segments.map(segment => segment.end)];
    return <ExerciseCard title="Sketch a function graph">
        <p>Draw one continuous graph that satisfies this description.</p>
        <ul className="ml-5 list-disc">
            {segments.map(({start, end, direction, form}) => <li key={start.x}>
                From x = {start.x} to {end.x}, y is {direction} and the graph is {form}.
            </li>)}
        </ul>
        <CoordinatePlot scalePoints={points} segments={payload.isSolutionView ? segments : []} />
        {payload.isSolutionView && <WorkedAnswer>One possible sketch is shown. Any continuous function with these directions and forms on the stated intervals is valid.</WorkedAnswer>}
    </ExerciseCard>;
}

export const FunctionQualitativeSketch = withConfig(FunctionQualitativeSketchViewSchema, FunctionQualitativeSketchCore);
let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<FunctionQualitativeSketch payload={payload} />);
    };
}
