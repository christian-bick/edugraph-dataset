import {createRoot} from 'react-dom/client';
import {formatStandardNumeral} from '../../../../lib/whole-number-notation.ts';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isDenseArray, isRecord} from '../../../../types/problem-guards/values.ts';
import type {WrittenAlgorithmChoiceProblem} from '../../../../types/problems.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {isValidStandardAlgorithmProblem, standardAlgorithmPresentation} from '../standard-algorithm-helpers.ts';
import {StandardAlgorithmPlaceValueTable} from '../standard-algorithm-place-value-table.tsx';
import {formatMultiplicationNumeral, PLACE_NAMES, validateStandardMultiplication} from '../standard-multiplication-helpers.ts';
import {AlgorithmWork} from '../standard-multiplication-work.tsx';
import {type OperationsWrittenAlgorithmChoiceViewConfig, OperationsWrittenAlgorithmChoiceViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'operations-written-algorithm-choice';
type WrittenCase = WrittenAlgorithmChoiceProblem['cases'][number];

function shortcutApplies(calculation: WrittenCase): boolean {
    return 'kind' in calculation
        ? calculation.partialRows.filter(row => row.multiplierDigit !== 0).length === 1
        : calculation.columns.filter(column => column.bottomDigit !== 0).length === 1
            && calculation.columns.every(column => column.regroupOut === 0);
}

function WrittenSetup({calculation}: {calculation: WrittenCase}) {
    const [top, bottom, symbol] = 'kind' in calculation
        ? [calculation.multiplicand, calculation.multiplier, '×']
        : [calculation.topValue, calculation.bottomValue, calculation.operation === 'addition' ? '+' : '−'];
    return (
        <div className="mx-auto mt-3 grid w-fit grid-cols-[auto_1fr] gap-x-3 border-b-2 border-slate-700 px-2 pb-1 text-right font-mono text-3xl font-bold tracking-widest tabular-nums" aria-label={`${top} ${symbol} ${bottom}`}>
            <span className="col-start-2" data-role="written-top">{top}</span>
            <span aria-hidden="true">{symbol}</span>
            <span data-role="written-bottom">{bottom}</span>
        </div>
    );
}

function WrittenWork({calculation}: {calculation: WrittenCase}) {
    if ('kind' in calculation) {
        const activePlaces = calculation.partialRows.filter(row => row.multiplierDigit !== 0).map(row => PLACE_NAMES[row.shiftPlaces]);
        return <>
            <p className="mb-3">{`${formatMultiplicationNumeral(calculation.multiplier)} has nonzero digits in the ${activePlaces.join(' and ')} places. The written algorithm aligns their partial products before adding them.`}</p>
            <AlgorithmWork data={calculation} isSolutionView={true} />
        </>;
    }

    const presentation = standardAlgorithmPresentation(calculation);
    const exchanges = presentation.columns.filter(column => column.regroupOut !== 0);
    const explanation = exchanges.length > 0
        ? `This calculation needs ${exchanges.length} exchanges, starting in the ${exchanges[0]!.placeName} column. The written algorithm records how each exchange changes the next column.`
        : 'More than one place must change. The written algorithm keeps each place aligned while working through the columns.';
    return <>
        <p className="mb-3">{explanation}</p>
        <StandardAlgorithmPlaceValueTable columns={presentation.columns} operation={calculation.operation} isSolutionView={true} />
    </>;
}

function ShortcutWork({calculation}: {calculation: WrittenCase}) {
    if ('kind' in calculation) {
        const row = calculation.partialRows.find(partial => partial.multiplierDigit !== 0)!;
        const places = row.shiftPlaces === 1 ? 'one place' : `${row.shiftPlaces} places`;
        return <>
            <p>{`The only nonzero multiplier digit is ${row.multiplierDigit} in the ${PLACE_NAMES[row.shiftPlaces]} place. Multiply ${formatMultiplicationNumeral(calculation.multiplicand)} by ${row.multiplierDigit} to get ${formatMultiplicationNumeral(row.unshiftedProduct)}, then shift the product digits ${places} left.`}</p>
            <p className="mt-2 text-center font-mono text-xl font-bold" data-role="shortcut-equation">
                {`${formatMultiplicationNumeral(calculation.multiplicand)} × ${formatMultiplicationNumeral(calculation.multiplier)} = ${formatMultiplicationNumeral(calculation.product)}`}
            </p>
        </>;
    }

    const presentation = standardAlgorithmPresentation(calculation);
    const column = presentation.columns.find(entry => entry.bottomDigit !== 0)!;
    return <>
        <p>{`${formatStandardNumeral(calculation.bottomValue)} has a nonzero digit only in the ${column.placeName} place. Change the ${column.placeName} digit from ${column.topDigit} to ${column.resultDigit}. Every other digit stays the same.`}</p>
        <p className="mt-2 text-center font-mono text-xl font-bold" data-role="shortcut-equation">{presentation.solutionEquation}</p>
    </>;
}

export function OperationsWrittenAlgorithmChoiceCore({payload}: {
    config: OperationsWrittenAlgorithmChoiceViewConfig;
    payload: ViewRenderPayload<typeof VIEW_ID>;
}) {
    const {problem: {data}, isSolutionView, seed} = payload;
    validateProblemData(VIEW_ID, data, ['kind', 'operation', 'cases']);
    if (data.kind !== 'written-algorithm-choice' || !isDenseArray(data.cases) || data.cases.length !== 2) {
        throw new ViewValidationError(VIEW_ID, 'Expected one pair of written calculation cases.');
    }
    if (data.operation === 'multiplication') {
        for (const calculation of data.cases) validateStandardMultiplication(VIEW_ID, calculation);
    } else if (!data.cases.every(calculation => calculation && calculation.operation === data.operation
        && isDenseArray(calculation.columns) && calculation.columns.every(isRecord) && isValidStandardAlgorithmProblem(calculation))) {
        throw new ViewValidationError(VIEW_ID, 'Expected coherent same-operation column calculations.');
    }

    const ordered: readonly WrittenCase[] = seed % 2 === 0 ? data.cases : [data.cases[1], data.cases[0]];
    const [a, b] = ordered.map((calculation, index) => ({
        calculation,
        name: index === 0 ? 'Calculation A' : 'Calculation B',
        shortcut: shortcutApplies(calculation)
    }));
    if (a.shortcut === b.shortcut) {
        throw new ViewValidationError(VIEW_ID, 'Expected exactly one calculation that fits the stated shortcut rule.');
    }
    const shortcut = a.shortcut ? a : b;
    const written = a.shortcut ? b : a;
    const rule = data.operation === 'multiplication'
        ? 'Use the shortcut when the multiplier has only one nonzero digit. Use the written algorithm when it has more.'
        : 'Use the shortcut when only one place changes and no exchange is needed. Use the written algorithm when more places change or an exchange is needed.';

    return (
        <main className="w-[980px] max-w-full rounded-2xl bg-white p-6 font-sans text-slate-900">
            <p className="text-center text-base leading-relaxed">{rule}</p>
            {isSolutionView ? (
                <div className="mt-3 space-y-3">
                    <section className="rounded-xl border-2 border-emerald-500 bg-emerald-50 p-4 text-emerald-950" data-role="written-choice">
                        <h2 className="mb-1 text-lg font-bold">{`${written.name} uses the written algorithm`}</h2>
                        <WrittenWork calculation={written.calculation} />
                    </section>
                    <section className="rounded-xl border border-slate-200 bg-slate-50 p-4" data-role="shortcut-choice">
                        <h2 className="mb-1 text-lg font-bold">{`${shortcut.name} uses the shortcut`}</h2>
                        <ShortcutWork calculation={shortcut.calculation} />
                    </section>
                </div>
            ) : (
                <>
                    <p className="mt-2 text-center text-lg font-semibold">Which calculation should use the written algorithm?</p>
                    <div className="mt-4 grid grid-cols-2 gap-3">
                        {[a, b].map(({name, calculation}) => (
                            <section className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-center" key={name} data-role="written-setup">
                                <h2 className="text-lg font-bold">{name}</h2>
                                <WrittenSetup calculation={calculation} />
                            </section>
                        ))}
                    </div>
                </>
            )}
        </main>
    );
}

export const OperationsWrittenAlgorithmChoice = withConfig(OperationsWrittenAlgorithmChoiceViewSchema, OperationsWrittenAlgorithmChoiceCore);

let root: ReturnType<typeof createRoot> | null = null;

if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (container) {
            if (!root) root = createRoot(container);
            root.render(<OperationsWrittenAlgorithmChoice payload={payload} />);
        }
    };
}
