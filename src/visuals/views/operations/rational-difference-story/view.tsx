import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isRationalProblemCalculationProblem} from '../../../../types/problem-guards/rational-problem-calculation.ts';
import type {ExactNumericLiteral} from '../../../../types/problems.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {ExactNumericExpression, exactNumericNotation} from '../numerical-power-expression-format.tsx';
import {RationalBinaryExpression} from '../rational-binary-presentation.tsx';
import {rationalCalculationValueText} from '../rational-calculation-display.ts';
import {RationalDifferenceStoryViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'rational-difference-story';

const settings = {
    temperature: {description: 'A thermometer measures the temperature inside a cooler.', quantity: 'temperature', unit: '°C'},
    elevation: {description: 'A platform’s elevation is measured relative to sea level.', quantity: 'elevation', unit: 'm'}
} as const;

const readingText = (reading: ExactNumericLiteral): string => exactNumericNotation(reading.notation).replace(/^-/, '−');

export function RationalDifferenceStoryCore({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const {problem: {data}, isSolutionView} = payload;
    validateProblemData(VIEW_ID, data, ['kind', 'profile', 'calculation', 'operation', 'operands', 'layout', 'context']);
    if (!isRationalProblemCalculationProblem(data) || data.profile !== 'binary' || data.operation !== 'subtraction'
        || data.calculation.finalValue.numerator >= 0) {
        throw new ViewValidationError(VIEW_ID, 'Expected two rational readings with an exact negative difference.');
    }

    const {description, quantity, unit} = settings[data.context.kind];
    const [final, initial] = data.operands;
    const finalReading = `${readingText(final)} ${unit}`;
    const initialReading = `${readingText(initial)} ${unit}`;
    const difference = rationalCalculationValueText(data.calculation.finalValue);
    const magnitude = difference.replace(/^−/, '');

    return (
        <ExerciseCard title="Explain the change">
            <p>{description}</p>
            <dl className="grid grid-cols-2 gap-3">
                <div className="rounded-lg border border-sky-200 bg-sky-50 px-3 py-2">
                    <dt className="font-medium">Initial reading</dt><dd data-role="initial-reading">{initialReading}</dd>
                </div>
                <div className="rounded-lg border border-sky-200 bg-sky-50 px-3 py-2">
                    <dt className="font-medium">Final reading</dt><dd data-role="final-reading">{finalReading}</dd>
                </div>
            </dl>
            <p className="flex flex-wrap items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xl"
                data-role="given-difference">
                <RationalBinaryExpression data={data} /> <span>=</span> <strong>{`${difference} ${unit}`}</strong>
            </p>
            {isSolutionView ? (
                <WorkedAnswer>
                    <p>The first operand, {finalReading}, is the final reading. The second operand, {initialReading},
                        is the initial reading. The negative difference means the {quantity} fell by {magnitude} {unit}.</p>
                    <p>Swapping the readings measures the same change in the opposite direction. It becomes an increase.</p>
                    <p className="flex flex-wrap items-center gap-2 text-xl" data-role="reversed-difference">
                        <ExactNumericExpression node={initial} atomic /> <span>−</span> <ExactNumericExpression node={final} atomic />
                        <span>=</span> <strong>{`+${magnitude} ${unit}`}</strong>
                    </p>
                </WorkedAnswer>
            ) : (
                <p className="font-semibold">
                    Which reading does each operand represent? Explain what the difference means for the {quantity}.
                    Explain how swapping the readings changes the sign, and state the unit.
                </p>
            )}
        </ExerciseCard>
    );
}

export const RationalDifferenceStory = withConfig(RationalDifferenceStoryViewSchema, RationalDifferenceStoryCore);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<RationalDifferenceStory payload={payload} />);
    };
}
