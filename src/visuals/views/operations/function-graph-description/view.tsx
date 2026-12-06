import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isFunctionGraphsProblem} from '../../../../types/problem-guards/grade-08-functions-statistics.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {CoordinatePlot, ExerciseCard, WorkedAnswer} from '../../grade-08-quantitative-display.tsx';
import {FunctionGraphDescriptionViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'function-graph-description';

export function FunctionGraphDescriptionCore({payload}: {
    payload: ViewRenderPayload<typeof VIEW_ID>;
}) {
    const {data} = payload.problem;
    if (!isFunctionGraphsProblem(data)) throw new ViewValidationError(VIEW_ID, 'The problem data does not satisfy its mathematical contract.');
    if (data.relation.kind !== 'piecewise') throw new ViewValidationError(VIEW_ID, 'Expected connected graph intervals.');
    const {segments} = data.relation;
    const points = [segments[0]!.start, ...segments.map(segment => segment.end)];
    return <ExerciseCard title="Describe the graph">
        <p>As x increases, identify the intervals where y increases, decreases, or stays constant. Describe where the graph is straight and where its steepness changes.</p>
        <CoordinatePlot scalePoints={points} points={points} segments={segments} labeledPoints={points} />
        {payload.isSolutionView && <WorkedAnswer>
            {segments.map(({start, end, direction, form}) => <p key={start.x}>
                From x = {start.x} to {end.x}, y is {direction}. The segment is {form} and its steepness {form === 'curved' ? 'changes' : 'is constant'}.
            </p>)}
        </WorkedAnswer>}
    </ExerciseCard>;
}

export const FunctionGraphDescription = withConfig(FunctionGraphDescriptionViewSchema, FunctionGraphDescriptionCore);
let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<FunctionGraphDescription payload={payload} />);
    };
}
