import {createRoot} from 'react-dom/client';
import type {MeasurementBenchmarkContext} from '../../../../types/measurement-benchmarks.ts';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {benchmarkRange} from '../measurement-benchmark-format.tsx';
import {MeasureBenchmarkPlausibilityViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const id = 'measure-benchmark-plausibility';
type Payload = ViewRenderPayload<typeof id>;
const situations = {
    'stair-tower': factor => `An outdoor stair tower has ${factor} levels of equal height. Each level gives an adult just enough headroom to walk through comfortably.`,
    'desk-row': factor => `A classroom has a row of ${factor} identical workstations side by side with no gaps. Each workstation fits one seated student.`,
    'warm-ups': factor => `A class begins with ${factor} short activities of equal duration, one after another.`,
    'group-reports': factor => `${factor} groups take equally long turns to tell the class about their projects.`,
    'school-supplies': factor => `${factor} students put the things they brought to school together on a scale. Each brings about the same amount.`,
    'water-mass': factor => `A tub is filled with ${factor} L of water. Someone wants to estimate the mass of the water.`,
    'garden-water': factor => `A gardener fills ${factor} identical portable containers to the top before watering the garden.`,
    'kitchen-water': factor => `A cook fills the same large pouring container ${factor} times to fill a tub with water.`
} satisfies Record<MeasurementBenchmarkContext, (factor: number) => string>;

export function MeasureBenchmarkPlausibilityCore({payload}: {payload: Payload}) {
    const data = payload.problem.data;
    validateProblemData(id, data, ['unit', 'comparison']);
    const {reference, factor, claimed, lower, upper, context} = data.comparison;
    if (!Object.hasOwn(situations, context)) throw new ViewValidationError(id, 'Expected a benchmark situation with a proposed measurement.');
    const plausible = lower <= claimed && claimed <= upper;
    return <ExerciseCard title="Check a measurement with a familiar reference">
        <p>{situations[context](factor)} Someone estimates the total as <strong>{claimed} {data.unit}</strong>.</p>
        <p>Name a familiar reference and estimate its typical size. Use it to decide whether the proposed total is reasonable, and explain your comparison.</p>
        {payload.isSolutionView && <WorkedAnswer>
            <p>A reference is <strong>{reference.name}</strong>, about {benchmarkRange(reference, data.unit)} in this situation.</p>
            <p>There are about {factor} of these amounts. Multiplying the lower and upper estimates by {factor} gives a total of roughly <strong>{benchmarkRange({low: lower, high: upper}, data.unit)}</strong>.</p>
            <p>{claimed} {data.unit} is {plausible ? 'within' : 'above'} that range. The estimate is <strong>{plausible ? 'reasonable' : 'too large'}</strong> for this reference.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}

const View = withConfig(MeasureBenchmarkPlausibilityViewSchema, MeasureBenchmarkPlausibilityCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: Payload) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<View payload={payload} />);
};
