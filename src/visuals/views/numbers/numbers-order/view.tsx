import {useMemo} from 'react';
import {createRoot} from 'react-dom/client';
import {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {presentNumbers, sortNumbers} from './helpers.ts';
import { NumbersOrderViewConfig, NumbersOrderViewSchema } from './spec.ts';
import { withConfig } from '../../withConfig.tsx';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import '../../../../tailwind.css';

interface CoreProps {
    config: NumbersOrderViewConfig;
    payload: ViewRenderPayload<'numbers-order'>;
}

const wideNumberFormatter = new Intl.NumberFormat('en-US');

export const NumbersOrderCore = ({ config, payload }: CoreProps) => {
    const { problem, isSolutionView } = payload;
    const data = problem.data;
    validateProblemData('numbers-order', data, ['numbers']);
    if (!Array.isArray(data.numbers) || data.numbers.length !== 5
        || data.numbers.some(number => !Number.isSafeInteger(number))
        || data.numbers.some((number, index) => index > 0 && data.numbers[index - 1]! >= number)) {
        throw new ViewValidationError(
            'numbers-order',
            'Expected five unique numbers in canonical ascending order.'
        );
    }
    const isDesc = config.isDesc;
    const wide = data.numbers.some(number => Math.abs(number) > 100);

    const sortedNumbers = useMemo(() => {
        return sortNumbers(data.numbers, isDesc);
    }, [data.numbers, isDesc]);
    const presentedNumbers = useMemo(() => {
        const presented = presentNumbers(data.numbers, payload.seed);
        if (wide && presented.every((number, index) => number === sortedNumbers[index])) {
            return [...presented.slice(1), presented[0]!];
        }
        return presented;
    }, [data.numbers, payload.seed, sortedNumbers, wide]);

    const arrowSymbol = isDesc ? '↘' : '↗';
    const size = wide ? 'w-[104px] text-base tabular-nums' : 'w-[50px] text-[1.5rem]';
    const format = (number: number) => wide ? wideNumberFormatter.format(number) : number;

    return (
        <div className="flex flex-col items-center p-5 bg-white w-fit">
            {!isSolutionView && (
                <div className="text-[1.2rem] font-bold text-slate-700 mb-4 text-center font-sans">
                    Arrange the numbers in {isDesc ? 'descending' : 'ascending'} order:
                </div>
            )}
            <div className="flex flex-row items-center gap-[15px]">
                <div className="flex gap-2.5 p-2.5 border-2 border-slate-200 rounded-xl bg-slate-50">
                    {presentedNumbers.map((n, i) => (
                        <div key={i} className={`${size} h-[50px] flex justify-center items-center font-bold text-slate-800`}>
                            {format(n)}
                        </div>
                    ))}
                </div>
                
                <div className="text-3xl text-slate-500 font-bold mx-[15px]">
                    {arrowSymbol}
                </div>
                
                <div className="flex gap-2.5">
                    {sortedNumbers.map((n, i) => {
                        let cls = `${size} border-2 border-slate-800 rounded h-[50px] flex justify-center items-center font-mono bg-white`;
                        if (isSolutionView) {
                            cls += ' text-emerald-700 border-emerald-600 bg-emerald-50 font-bold';
                        }
                        return (
                            <div key={i} className={cls}>
                                {isSolutionView ? format(n) : ''}
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

export const NumbersOrder = withConfig(NumbersOrderViewSchema, NumbersOrderCore);

let root: ReturnType<typeof createRoot> | null = null;

if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<'numbers-order'>) => {
        const container = document.getElementById('view');
        if (container) {
            if (!root) {
                root = createRoot(container);
            }
            root.render(<NumbersOrder payload={payload} />);
        }
    };
}
