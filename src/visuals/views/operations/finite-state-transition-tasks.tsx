import {equalAffineScalars} from '../../../types/problem-guards/algebra-affine.ts';
import type {FiniteStateTransitionModel, InvariantDistributionInterpretation, LimitingMatrixInterpretation,
    MatrixPowerPrediction} from '../../../types/finite-state-transition.ts';
import type {AlgebraicScalar} from '../../../types/problems.ts';
import type {ExactMatrix} from '../../../types/square-matrix-problems.ts';
import {ExactMatrixDisplay} from './exact-matrix-display.tsx';
import {KeyedMatrix} from './keyed-matrix-display.tsx';
import {exactNumericValue} from './numerical-power-expression-format.tsx';

const stateContexts = {
    communicating: {
        names: ['East depot', 'West depot'],
        setup: 'A tracking system records which depot holds a parcel at each daily check.',
        group: 'parcels', unit: 'parcel'
    },
    absorbing: {
        names: ['North depot', 'Sorting hub', 'South depot'],
        setup: 'A tracking system records where a parcel is held at each daily check.',
        group: 'parcels', unit: 'parcel'
    },
    swap: {
        names: ['Bay A', 'Bay B'],
        setup: 'At each update, robots move between two bays according to the given probabilities.',
        group: 'robots', unit: 'robot'
    }
} as const;
const answer = 'space-y-3 rounded-lg border border-emerald-200 bg-emerald-50 p-4';
const page = 'mx-auto max-w-4xl space-y-3 bg-white p-5 text-base text-slate-900';

function TransitionGiven({model, matrix}: {model: FiniteStateTransitionModel; matrix: ExactMatrix}) {
    const {names, setup} = stateContexts[model.family];
    return <section className="space-y-2" data-role="one-step-given">
        <p>{setup} A row is the current state and a column is the state at the next check.</p>
        <KeyedMatrix entries={matrix} rows={names} columns={names} label="P · One-step probabilities" />
    </section>;
}

function shareExpression(row: readonly AlgebraicScalar[], matrix: ExactMatrix, column: number) {
    return row.map((entry, i) => `${exactNumericValue(entry)} × ${exactNumericValue(matrix[i]![column]!)}`).join(' + ');
}

export function MatrixPowerPredictionTask({data, solved}: {data: MatrixPowerPrediction; solved: boolean}) {
    const {model, transition, initial, steps, powers, distribution, focus} = data;
    const {names, unit} = stateContexts[model.family];
    return <main className={page}>
        <h1 className="text-xl font-semibold">Predict a state after repeated transitions</h1>
        <TransitionGiven model={model} matrix={transition} />
        <KeyedMatrix entries={[initial]} rows={['u']} columns={names} label="u · Initial distribution" />
        <p>Form P<sup>{steps}</sup>, then find uP<sup>{steps}</sup>. Explain the probability for a {unit} to be at <strong>{names[focus]}</strong> after {steps} transitions.</p>
        {solved && <section className={answer} data-role="matrix-power-worked">
            <p>Multiply in order using P<sup>k</sup> = P<sup>k − 1</sup>P.</p>
            <div className="flex flex-wrap gap-4" data-role="repeated-transition-powers">
                {powers.slice(1).map((power, i) => <p key={i} className="flex items-center rounded-md bg-white px-2 py-1">
                    <strong>P<sup>{i + 2}</sup> = </strong><ExactMatrixDisplay entries={power} label={`P to the power ${i + 2}`} />
                </p>)}
            </div>
            <KeyedMatrix entries={[distribution]} rows={[`uP${'⁰¹²³⁴'[steps]}`]} columns={names} label={`Distribution after ${steps} transitions`} focus={[0, focus]} />
            <p data-role="matrix-power-dot-product">For {names[focus]}, multiply the initial row by that column of P<sup>{steps}</sup> to get
                {' '}{shareExpression(initial, powers[steps - 1]!, focus)} = {exactNumericValue(distribution[focus]!)}.</p>
            <p data-role="matrix-power-context-meaning">A {unit} drawn from the initial distribution has probability <strong>{exactNumericValue(distribution[focus]!)}</strong> of being at {names[focus]} after {steps} transitions.</p>
        </section>}
    </main>;
}

export function LimitingMatrixTask({data, solved}: {data: LimitingMatrixInterpretation; solved: boolean}) {
    const {model, transition, limit, focus} = data;
    const {names, unit} = stateContexts[model.family];
    const [row, column] = focus;
    const secondRow = limit.length - 1;
    const sameRows = limit[0]!.every((entry, j) => equalAffineScalars(entry, limit[secondRow]![j]!));
    return <main className={page}>
        <h1 className="text-xl font-semibold">Interpret limiting transition probabilities</h1>
        <TransitionGiven model={model} matrix={transition} />
        <KeyedMatrix entries={limit} rows={names} columns={names} label="L · Entrywise limit of Pⁿ" focus={focus} />
        <p>Explain the marked cell in L. Compare the rows for starting at <strong>{names[0]}</strong> and <strong>{names[secondRow]}</strong>.
            Does the long-run distribution depend on where the {unit} starts?</p>
        {solved && <section className={answer} data-role="limiting-matrix-worked">
            <p data-role="limiting-conditional-meaning">If a {unit} starts at <strong>{names[row]}</strong>, its probability of being at
                {' '}<strong>{names[column]}</strong> after n checks approaches <strong>{exactNumericValue(limit[row]![column]!)}</strong> as n grows.</p>
            <KeyedMatrix entries={[limit[0]!, limit[secondRow]!]} rows={[names[0]!, names[secondRow]!]} columns={names} label="Compare the two starting rows" />
            <p data-role="limiting-start-dependence">{sameRows
                ? 'These are the two possible starting states, and their limiting rows are identical. Every initial distribution therefore leads to the same long-run distribution.'
                : 'The two starting states have different limiting rows. Starting in either of those states leads to a different long-run distribution, so the initial state matters.'}</p>
        </section>}
    </main>;
}

export function InvariantDistributionInterpretationTask({data, solved}: {data: InvariantDistributionInterpretation; solved: boolean}) {
    const {model, transition, stationary, evenPower} = data;
    const {names, group} = stateContexts[model.family];
    return <main className={page}>
        <h1 className="text-xl font-semibold">Interpret an invariant distribution</h1>
        <TransitionGiven model={model} matrix={transition} />
        <KeyedMatrix entries={[stationary]} rows={['u']} columns={names} label="u · Current shares" />
        <p>The given row satisfies <strong>uP = u</strong>. Explain what remains constant at every check and how individual {group} can still change state.
            {model.family === 'swap' && <> What happens to the state of a robot after an odd number of steps and after an even number?</>}</p>
        {solved && <section className={answer} data-role="invariant-distribution-worked">
            <p data-role="invariant-share-meaning">The distribution retains a share of <strong>{exactNumericValue(stationary[0]!)}</strong> at {names[0]} and
                <strong> {exactNumericValue(stationary[1]!)}</strong> at {names[1]}. Applying P again to the same row keeps both shares at these values after each step.</p>
            {model.family === 'swap' ? <>
                <p data-role="swap-powers-meaning">Every robot switches bays on each step. An odd power of P switches the two bays, while an even power returns each robot to its starting bay.
                    The half-and-half distribution stays fixed under both powers.</p>
                <div className="flex flex-wrap items-center gap-3">
                    <p className="flex items-center">P (odd) = <ExactMatrixDisplay entries={transition} label="Odd powers switch states" /></p>
                    <p className="flex items-center">P<sup>2</sup>{' (even) = '}<ExactMatrixDisplay entries={evenPower} label="Even powers are the identity" /></p>
                </div>
            </> : <p data-role="invariant-individual-motion">The one-step move from {names[0]} to {names[1]} has probability {exactNumericValue(transition[0]![1]!)},
                and the reverse move has probability {exactNumericValue(transition[1]![0]!)}. These moves balance at the given shares, so individuals can move while the aggregate proportions stay fixed.</p>}
        </section>}
    </main>;
}
