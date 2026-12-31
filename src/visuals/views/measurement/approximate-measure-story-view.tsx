import type {AbstractProblem, RenderPayload} from '../../../types/ml-engine.ts';
import {isDenseArray, isSafeInteger} from '../../../types/problem-guards/values.ts';
import type {ApproximateMeasurementStoryProblem, ApproximateMeasurementUnit} from '../../../types/problems.ts';
import {validateProblemData, ViewValidationError} from '../../helpers/validation.ts';

const contexts = {
    metre: {
        unit: 'm', quantity: 'length',
        addition: (a, b) => `One stretch of a trail measures ${a} and the next stretch measures ${b}.`,
        subtraction: (a, b) => `A trail is ${a} long. A walker has covered ${b}.`
    },
    kilogram: {
        unit: 'kg', quantity: 'mass',
        addition: (a, b) => `One load has a mass of ${a} and another load has a mass of ${b}.`,
        subtraction: (a, b) => `A shipment has a mass of ${a}. A crate with a mass of ${b} is removed.`
    },
    minute: {
        unit: 'min', quantity: 'time',
        addition: (a, b) => `The first session lasts ${a} and the second session lasts ${b}.`,
        subtraction: (a, b) => `A session lasts ${a}. The class has already spent ${b} on it.`
    }
} as const satisfies Record<ApproximateMeasurementUnit, {
    unit: string;
    quantity: string;
    addition: (a: string, b: string) => string;
    subtraction: (a: string, b: string) => string;
}>;

const positiveInteger = (value: unknown): value is number => isSafeInteger(value) && value > 0;
const positivePair = (values: unknown): values is readonly [number, number] =>
    isDenseArray(values) && values.length === 2 && values.every(positiveInteger);

function validEstimate(data: ApproximateMeasurementStoryProblem): boolean {
    return data.kind === 'approximate-measurement-story' && Object.hasOwn(contexts, data.unit)
        && (data.operation === 'addition' || data.operation === 'subtraction')
        && positivePair(data.measured) && positivePair(data.rounded) && positiveInteger(data.proposed) && data.proposed <= 100
        && data.measured.every((value, index) => data.rounded[index] === Math.round(value / 10) * 10)
        && data.estimate >= 20 && data.estimate <= 90 && data.estimate === (data.operation === 'addition'
            ? data.rounded[0] + data.rounded[1] : data.rounded[0] - data.rounded[1]) && data.roundingErrorBound === 10;
}

export function ApproximateMeasureStoryView({viewId, task, payload}: {
    viewId: string;
    task: 'estimate' | 'judge';
    payload: RenderPayload<AbstractProblem<ApproximateMeasurementStoryProblem>>;
}) {
    const {problem: {data}, isSolutionView} = payload;
    validateProblemData(viewId, data, ['kind', 'unit', 'operation', 'measured', 'rounded', 'estimate', 'roundingErrorBound', 'proposed']);
    if (!validEstimate(data)) throw new ViewValidationError(viewId, 'Expected coherent rounding evidence for the given measurements.');

    const {unit, quantity} = contexts[data.unit];
    const measure = (value: number) => `${value} ${unit}`;
    const story = contexts[data.unit][data.operation](measure(data.measured[0]), measure(data.measured[1]));
    const requested = data.operation === 'addition' ? `total ${quantity}` : `remaining ${quantity}`;
    const symbol = data.operation === 'addition' ? '+' : '−';
    const [a, b] = data.rounded;
    const proposed = measure(data.proposed);
    const error = data.roundingErrorBound;
    const [minimum, maximum] = [data.estimate - error, data.estimate + error];
    const plausible = data.proposed >= minimum && data.proposed <= maximum;
    return (
        <main className="w-[780px] max-w-full rounded-xl bg-white p-6 font-sans text-slate-900">
            <p className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-xl" data-role="measurement-story">{story}</p>
            {task === 'estimate' ? (
                <p className="mt-3 text-lg" data-role="task">{`Choose nearby multiples of ten for the two measurements. Estimate the ${requested} and include its unit.`}</p>
            ) : (
                <section className="mt-3 text-lg" data-role="task">
                    <p className="font-semibold" data-role="proposal">{`A proposed value for the ${requested} is ${proposed}.`}</p>
                    <p>{`Round the measurements to the nearest ten. Is the proposed result within ${measure(error)} of your estimate? Explain.`}</p>
                </section>
            )}
            {isSolutionView && (
                <section className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-emerald-950">
                    <p className="text-base" data-role="rounded-measurements">
                        {`Round ${measure(data.measured[0])} to ${measure(a)} and ${measure(data.measured[1])} to ${measure(b)}.`}
                    </p>
                    <p className="mt-2 text-2xl font-bold tabular-nums" data-role="estimate">{`${measure(a)} ${symbol} ${measure(b)} = ${measure(data.estimate)}`}</p>
                    {task === 'judge' && (
                        <div className="mt-2 space-y-1">
                            <p>{`Within ${measure(error)} of the estimate means from ${measure(minimum)} to ${measure(maximum)}.`}</p>
                            <p className="font-semibold" data-role="verdict">
                                {plausible ? `${proposed} is plausible because it is inside that interval.`
                                    : `${proposed} is implausible because it is outside that interval.`}
                            </p>
                        </div>
                    )}
                </section>
            )}
        </main>
    );
}
