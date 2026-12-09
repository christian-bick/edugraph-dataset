import type {ReactNode} from 'react';
import type {CalculatorEvaluation} from '../../../types/exponential-logarithm-problems.ts';
import {ExerciseCard, WorkedAnswer} from '../quantitative-display.tsx';

/** Expression meaning, accepted branches, units and rounding belong to the mathematical producer. */
export function CalculatorWorksheet({given, evidence, quantity, unit, answer}: {
    given: ReactNode; evidence: CalculatorEvaluation; quantity: string; unit: string; answer: boolean;
}) {
    const {decimalPlaces, angleMode} = evidence;
    return <ExerciseCard title="Evaluate the exact expression with a calculator">
        {given}
        <p>Record your calculator entry{angleMode && ' and angle mode'}. Round the {quantity} to {decimalPlaces} decimal {decimalPlaces === 1 ? 'place' : 'places'} and give its unit.</p>
        <section className="space-y-2 rounded-lg bg-slate-800 p-4 text-slate-100" aria-label="Scientific calculator">
            <p className="text-sm font-semibold">Scientific calculator{angleMode && <> · Angle mode {answer ? angleMode : '____'}</>}</p>
            <div className="space-y-1 rounded bg-emerald-50 p-3 font-mono text-lg text-slate-950">
                <p>Input <span className="ml-3">{answer ? evidence.entry : '________________'}</span></p>
                <p>Display <span className="ml-3">{answer ? evidence.display : '________________'}</span></p>
            </div>
        </section>
        {answer && <WorkedAnswer><p>The {quantity} is approximately <strong>{evidence.rounded} {unit}</strong>.</p></WorkedAnswer>}
    </ExerciseCard>;
}
