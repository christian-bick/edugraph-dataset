import {createRoot} from 'react-dom/client';
import type {QualitativeAssociationCases} from '../../../../types/grade-08-functions-statistics.ts';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isBivariateMeasurementsProblem} from '../../../../types/problem-guards/grade-08-functions-statistics.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {CoordinatePlot, ExerciseCard, WorkedAnswer} from '../../grade-08-quantitative-display.tsx';
import {measurementLabel} from '../bivariate-measurement-display.tsx';
import {ScatterPlotAssociationInterpretationViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'scatter-plot-association-interpretation';

function PatternExplanation({example}: {example: QualitativeAssociationCases[number]}) {
    switch (example.kind) {
        case 'positive-linear': return <>
            Most points rise from left to right in a narrow, roughly straight band. The point at ({example.outlier.x}, {example.outlier.y})
            lies well above that band and is an outlier.
        </>;
        case 'decreasing-curved': return <>
            The points fall as the input increases and the drop gets smaller. This clear negative association follows a curve.
        </>;
        case 'two-clusters': return <>
            Small input values form one cluster and large input values form another. Both clusters have
            the same mix of low, middle, and high outputs, so there is no overall increase or decrease.
        </>;
    }
}

export function ScatterPlotAssociationInterpretationCore({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const {data} = payload.problem;
    if (!isBivariateMeasurementsProblem(data) || data.profile !== 'qualitative-association') {
        throw new ViewValidationError(VIEW_ID, 'Expected paired observations with checked association patterns.');
    }
    const cases = data.cases.map((_, index) => data.cases[(index + (payload.seed >>> 0)) % data.cases.length]!);
    const scalePoints = data.cases.flatMap(example => example.points);
    return <ExerciseCard title="Describe the patterns in these scatter plots">
        <p>Each plot shows paired measurements for a different group. Describe the direction and shape of any apparent trend and how closely the points follow it. Identify any clusters or unusual points.</p>
        <div className="grid grid-cols-2 gap-3">
            {cases.map((example, index) => <section key={example.kind}>
                <h2 className="mb-1 font-semibold">Group {index + 1}</h2>
                <CoordinatePlot scalePoints={scalePoints} points={example.points}
                    xLabel={measurementLabel(data.input)} yLabel={measurementLabel(data.output)} />
                {payload.isSolutionView && <div className="mt-1 text-base">
                    <WorkedAnswer><PatternExplanation example={example} /></WorkedAnswer>
                </div>}
            </section>)}
        </div>
    </ExerciseCard>;
}

export const ScatterPlotAssociationInterpretation = withConfig(ScatterPlotAssociationInterpretationViewSchema,
    ScatterPlotAssociationInterpretationCore);
let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<ScatterPlotAssociationInterpretation payload={payload} />);
    };
}
