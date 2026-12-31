import type {AbstractProblem, RenderPayload} from '../../../types/ml-engine.ts';
import type {ShapePatternProblem} from '../../../types/problems.ts';
import {validateProblemData, ViewValidationError} from '../../helpers/validation.ts';
import {DIRECTION_NAMES, validateShapePattern} from './shape-patterns-helpers.ts';
import {GeometryToken} from './shape-patterns-view.tsx';

const rules = {
    'growth-parity': [
        'Add one square to make each next figure.',
        'Add two squares to make each next figure.',
        'Keep the number of squares the same.'
    ],
    'rotation-axis': [
        'Turn the triangle a quarter-turn clockwise each time.',
        'Turn the triangle a quarter-turn counterclockwise each time.',
        'Turn the triangle a half-turn each time.'
    ]
} as const;

function RuleChoice({data, isSolutionView, seed}: {data: ShapePatternProblem; isSolutionView: boolean; seed: number}) {
    const options = rules[data.patternKind];
    const offset = Math.abs(seed % options.length);
    const ordered = [...options.slice(offset), ...options.slice(0, offset)];
    return (
        <ol className="mt-4 grid grid-cols-3 gap-3" aria-label="Rule choices">
            {ordered.map((option, index) => {
                const selected = isSolutionView && option === options[0];
                return (
                    <li key={option} data-role="pattern-rule-option" data-selected={selected || undefined}
                        className={`rounded-lg border-2 px-4 py-3 text-base font-semibold ${selected
                            ? 'border-emerald-500 bg-emerald-50 text-emerald-950' : 'border-slate-200 bg-white text-slate-900'}`}>
                        <span className="mr-2 font-bold">{String.fromCharCode(65 + index)}.</span>
                        {option}
                    </li>
                );
            })}
        </ol>
    );
}

function RuleEvidence({data}: {data: ShapePatternProblem}) {
    return (
        <ol className="mt-3 flex flex-wrap justify-center gap-2" aria-label="Check each change">
            {data.sequence.slice(1).map((term, index) => {
                const previous = data.sequence[index]!;
                const evidence = data.patternKind === 'growth-parity'
                    ? `${previous.tokens.length} + ${data.recurrence.squareCountIncrease} = ${term.tokens.length} squares`
                    : `${DIRECTION_NAMES[previous.tokens[0]!.orientation]} → ${DIRECTION_NAMES[term.tokens[0]!.orientation]}`;
                return (
                    <li className="rounded-md border border-emerald-200 bg-white px-3 py-1.5 text-center" key={term.position}>
                        <div className="text-xs font-semibold">{`Figures ${previous.position} → ${term.position}`}</div>
                        <div className="font-mono text-sm font-bold" data-role="shape-transition-check">{evidence}</div>
                    </li>
                );
            })}
        </ol>
    );
}

function describeRule(data: ShapePatternProblem): string {
    if (data.patternKind === 'growth-parity') {
        const count = data.recurrence.initialSquareCount;
        return `Start with ${count} ${count === 1 ? 'square' : 'squares'}. Add one square of the same size to make each next figure.`;
    }
    return `Start with a triangle pointing ${DIRECTION_NAMES[data.recurrence.initialOrientation]}. Keep the triangle the same size and turn it a quarter-turn clockwise to make each next figure.`;
}

export function ShapePatternRuleView({mode, viewId, payload}: {
    mode: 'choice' | 'description';
    viewId: string;
    payload: RenderPayload<AbstractProblem<ShapePatternProblem>>;
}) {
    const {problem: {data}, isSolutionView, seed} = payload;
    validateProblemData(viewId, data, ['patternKind', 'recurrence', 'sequence', 'emergentFeature']);
    validateShapePattern(data, viewId);
    if (!Number.isSafeInteger(seed)) {
        throw new ViewValidationError(viewId, 'Render seed must be a safe integer.');
    }
    return (
        <main className="w-[920px] max-w-full rounded-2xl bg-white p-6 font-sans text-slate-900">
            {!isSolutionView && (
                <p className="mb-4 text-center text-xl font-bold">
                    {mode === 'choice' ? 'Which rule builds each figure from the one before it?'
                        : 'Describe the rule in words. Explain what changes and what stays the same from one figure to the next.'}
                </p>
            )}
            <ol className="grid grid-cols-6 gap-3" aria-label="Complete figure sequence">
                {data.sequence.map(term => (
                    <li key={term.position} className="flex h-[134px] flex-col rounded-xl border-2 border-slate-200 bg-slate-50 p-2" data-role="shape-pattern-frame">
                        <div className="text-center text-xs font-bold text-slate-700">{`Figure ${term.position}`}</div>
                        <div className="flex flex-1 items-center justify-center">
                            <div className={term.tokens.length === 1 ? 'flex justify-center' : 'grid grid-cols-3 place-items-center gap-1'}>
                                {term.tokens.map((token, index) => <GeometryToken key={index} token={token} />)}
                            </div>
                        </div>
                    </li>
                ))}
            </ol>
            {mode === 'choice' && <RuleChoice data={data} isSolutionView={isSolutionView} seed={seed} />}
            {isSolutionView && (
                <section className="mt-4 rounded-lg border-2 border-emerald-500 bg-emerald-50 px-4 py-3 text-emerald-950" data-role="shape-rule-evidence">
                    <p className="text-center font-semibold">{describeRule(data)}</p>
                    <RuleEvidence data={data} />
                </section>
            )}
        </main>
    );
}
