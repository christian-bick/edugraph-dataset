import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isFunctionCorrespondencesProblem} from '../../../../types/problem-guards/grade-08-functions-statistics.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {CoordinatePlot, ExerciseCard, NumberPairsTable, WorkedAnswer} from '../../grade-08-quantitative-display.tsx';
import {FunctionGraphCorrespondenceViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'function-graph-correspondence';

export function FunctionGraphCorrespondenceCore({payload}: {
    payload: ViewRenderPayload<typeof VIEW_ID>;
}) {
    const {data} = payload.problem;
    if (!isFunctionCorrespondencesProblem(data)) throw new ViewValidationError(VIEW_ID, 'The problem data does not satisfy its mathematical contract.');
    const {present, absent} = data.membership;
    const [first, second] = (payload.seed & 1) === 0 ? [present, absent] : [absent, present];
    return <ExerciseCard title="What belongs on this function graph?">
        <p>The table gives the complete rule for the allowed inputs. Which of ({first.x}, {first.y}) and ({second.x}, {second.y}) belongs on the graph? Explain how the rule and graph tell you.</p>
        <div className="grid grid-cols-[auto_1fr] items-start gap-4">
            <NumberPairsTable points={data.valid.pairs} />
            <CoordinatePlot scalePoints={[...data.valid.pairs, absent]} points={data.valid.pairs} />
        </div>
        {payload.isSolutionView && <WorkedAnswer>
            The rule gives {present.y} for input {present.x}, so ({present.x}, {present.y}) appears on the graph.
            The rule never pairs {absent.x} with {absent.y}. The graph is exactly the allowed input–output pairs.
        </WorkedAnswer>}
    </ExerciseCard>;
}

export const FunctionGraphCorrespondence = withConfig(FunctionGraphCorrespondenceViewSchema, FunctionGraphCorrespondenceCore);
let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<FunctionGraphCorrespondence payload={payload} />);
    };
}
