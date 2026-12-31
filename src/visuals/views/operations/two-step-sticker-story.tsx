import type {ArithmeticOperation, ArithmeticWordProblemTwoStep} from '../../../types/problems.ts';
import {validateProblemData, ViewValidationError} from '../../helpers/validation.ts';
import {applyOperation, operationSymbol} from './arithmetic-word-problem-within-100-helpers.ts';

const operations: readonly ArithmeticOperation[] = ['addition', 'subtraction', 'multiplication', 'division'];

function validateStory(data: ArithmeticWordProblemTwoStep, viewId: string): void {
    validateProblemData(viewId, data, ['kind', 'num1', 'num2', 'num3', 'operations', 'intermediate', 'answer']);
    if (data.kind !== 'two-step' || !Array.isArray(data.operations) || data.operations.length !== 2
        || !operations.includes(data.operations[0]) || !operations.includes(data.operations[1])
        || ![data.num1, data.num2, data.num3, data.intermediate, data.answer]
            .every(value => Number.isSafeInteger(value) && value > 0)) {
        throw new ViewValidationError(viewId, 'Expected two connected operations with positive whole-number quantities.');
    }
    if (applyOperation(data.num1, data.num2, data.operations[0]) !== data.intermediate
        || applyOperation(data.intermediate, data.num3, data.operations[1]) !== data.answer) {
        throw new ViewValidationError(viewId, 'The intermediate and final quantities must match the two operations.');
    }
}

const count = (value: number, noun: string) => `${value} ${noun}${value === 1 ? '' : 's'}`;
const stickers = (value: number) => count(value, 'sticker');

function projectStory(data: ArithmeticWordProblemTwoStep) {
    const {num1, num2, num3, intermediate, answer} = data;
    const first = {
        addition: {
            action: `Mina has ${stickers(num1)} and receives ${count(num2, 'more sticker')}.`,
            meaning: `After receiving more stickers, Mina has ${stickers(intermediate)}.`
        },
        subtraction: {
            action: `Mina has ${stickers(num1)} and gives away ${stickers(num2)}.`,
            meaning: `After giving some away, Mina has ${stickers(intermediate)} left.`
        },
        multiplication: {
            action: `Mina opens ${count(num1, 'pack')} with ${stickers(num2)} in each pack.`,
            meaning: `Mina gets ${stickers(intermediate)} altogether from the packs.`
        },
        division: {
            action: `Mina splits ${stickers(num1)} into ${count(num2, 'equal share')} and keeps one share.`,
            meaning: `The share Mina keeps contains ${stickers(intermediate)}.`
        }
    }[data.operations[0]];
    const second = {
        addition: {
            action: `Then Mina receives ${count(num3, 'more sticker')}.`,
            meaning: `After receiving more stickers at the end, Mina has ${stickers(answer)}.`,
            connection: 'The first result gives the number she has before receiving more.'
        },
        subtraction: {
            action: `Then Mina gives away ${stickers(num3)} from that collection.`,
            meaning: `After the last giveaway, Mina has ${stickers(answer)} left.`,
            connection: 'The first result gives the number she has before giving some away.'
        },
        multiplication: {
            action: `Then Mina swaps each of those stickers for ${stickers(num3)} of a different design.`,
            meaning: `After the swap, Mina has ${stickers(answer)} altogether.`,
            connection: 'The first result tells how many stickers she swaps. She receives the stated number in return for each one.'
        },
        division: {
            action: `Then Mina puts those stickers into ${count(num3, 'envelope')}, with an equal number in each.`,
            meaning: `Each envelope contains ${stickers(answer)}.`,
            connection: 'The first result gives the number of stickers she puts into the envelopes.'
        }
    }[data.operations[1]];
    const question = data.operations[1] === 'division'
        ? 'How many stickers are in each envelope?'
        : 'How many stickers does Mina have at the end?';
    return {first, second, question};
}

interface TwoStepStickerStoryProps {
    data: ArithmeticWordProblemTwoStep;
    task: 'interpret' | 'solve';
    isSolutionView: boolean;
    viewId: string;
}

export function TwoStepStickerStory({data, task, isSolutionView, viewId}: TwoStepStickerStoryProps) {
    validateStory(data, viewId);
    const {first, second, question} = projectStory(data);
    const interpret = task === 'interpret';
    const calculations = [
        {
            label: 'First calculation',
            equality: `${data.num1} ${operationSymbol(data.operations[0])} ${data.num2} = ${data.intermediate}`,
            meaning: first.meaning
        },
        {
            label: 'Second calculation',
            equality: `${data.intermediate} ${operationSymbol(data.operations[1])} ${data.num3} = ${data.answer}`,
            meaning: second.meaning
        }
    ];

    return (
        <main className="w-[660px] max-w-full rounded-2xl bg-white p-8 font-sans text-slate-800">
            <p className="rounded-xl border-l-4 border-sky-500 bg-slate-50 p-5 text-lg leading-relaxed" data-role="story">
                {first.action} {second.action}
            </p>
            <p className="mt-4 text-xl font-bold">
                {interpret
                    ? 'Explain in words what each result counts and why the first is needed for the second calculation.'
                    : question}
            </p>
            {(interpret || isSolutionView) && (
                <div className="mt-5 grid gap-3">
                    {calculations.map(({label, equality, meaning}) => (
                        <div key={label} className="rounded-xl border border-slate-200 px-4 py-3">
                            <div className="text-sm font-semibold text-slate-600">{label}</div>
                            <div className="mt-1 font-mono text-2xl font-bold" data-role="calculation">{equality}</div>
                            {isSolutionView && interpret && (
                                <p className="mt-1 text-base text-slate-700" data-role="result-meaning">{meaning}</p>
                            )}
                        </div>
                    ))}
                </div>
            )}
            {isSolutionView && (
                <p className="mt-4 rounded-lg bg-emerald-50 px-4 py-3 font-semibold leading-relaxed text-emerald-900"
                    data-role={interpret ? 'step-connection' : 'story-answer'}>
                    {interpret ? second.connection : second.meaning}
                </p>
            )}
        </main>
    );
}
