import type {EverydayQuantityPair, EverydayQuantityRuleProblem} from '../../../types/everyday-quantity-rules.ts';
import {isEverydayQuantityRuleProblem} from '../../../types/problem-guards/everyday-quantity-rule.ts';
import {ViewValidationError} from '../../helpers/validation.ts';

interface ContextCopy {
    background: string;
    input: string;
    output: string;
    outputUnit: string;
    observation: (pair: EverydayQuantityPair) => string;
    explain: (amount: number, initial: number) => string;
}

const contexts: Record<EverydayQuantityRuleProblem['context'], ContextCopy> = {
    'notebook-price': {
        background: 'Nora buys notebooks from a shop that charges the same price for each notebook.',
        input: 'Number of notebooks',
        output: 'Total cost',
        outputUnit: 'euros',
        observation: ({input, output}) => `${input} notebooks cost ${output} euros.`,
        explain: amount => `Each notebook costs ${amount} euros. Multiply the number of notebooks by ${amount} to find the total cost in euros.`
    },
    'sticker-packs': {
        background: 'Mina opens packs that each contain the same number of stickers.',
        input: 'Number of packs',
        output: 'Total number of stickers',
        outputUnit: 'stickers',
        observation: ({input, output}) => `${input} packs contain ${output} stickers.`,
        explain: amount => `Each additional pack adds ${amount} stickers. Multiply the number of packs by ${amount} to find the total number of stickers.`
    },
    'weekly-savings': {
        background: 'Noah already has some savings. He adds the same amount each week.',
        input: 'Number of weeks',
        output: 'Total savings',
        outputUnit: 'euros',
        observation: ({input, output}) => `After ${input} weeks, Noah has ${output} euros.`,
        explain: (amount, initial) => `Noah starts with ${initial} euros. Multiply the number of weeks by ${amount} euros per week and add the starting savings.`
    },
    'library-shelf': {
        background: 'A shelf already holds some books. A librarian adds books from boxes with an equal number in each box.',
        input: 'Number of boxes unpacked',
        output: 'Total number of books on the shelf',
        outputUnit: 'books',
        observation: ({input, output}) => `After unpacking ${input} boxes, the shelf holds ${output} books.`,
        explain: (amount, initial) => `The shelf starts with ${initial} books. Multiply the number of boxes by ${amount} books per box and add the books already on the shelf.`
    }
};

function VerbalEvidence({data, copy}: {data: EverydayQuantityRuleProblem; copy: ContextCopy}) {
    const [first, second, , last] = data.pairs;
    return (
        <div className="mb-5 rounded-xl bg-slate-50 p-5 text-lg leading-relaxed">
            <p>{copy.background}</p>
            <p className="mt-2" data-role="verbal-pairs">{copy.observation(first)} {copy.observation(second)} {copy.observation(last)}</p>
        </div>
    );
}

function QuantityRoles({data, copy, seed, isSolutionView}: SceneProps & {seed: number}) {
    const names = (seed & 1) === 0 ? [copy.input, copy.output] : [copy.output, copy.input];
    return (
        <>
            <VerbalEvidence data={data} copy={copy} />
            <p className="font-semibold">Which quantity is the input, and which quantity depends on it?</p>
            {isSolutionView ? (
                <dl className="mt-4 grid grid-cols-2 gap-3">
                    <div className="rounded-xl bg-emerald-50 p-4">
                        <dt className="font-bold">Input quantity</dt><dd data-role="input-quantity">{copy.input}</dd>
                    </div>
                    <div className="rounded-xl bg-emerald-50 p-4">
                        <dt className="font-bold">Dependent quantity</dt><dd data-role="dependent-quantity">{copy.output}</dd>
                    </div>
                </dl>
            ) : (
                <ul className="mt-4 grid grid-cols-2 gap-3">
                    {names.map(name => <li key={name} data-role="quantity-choice" className="rounded-xl border border-slate-300 p-4">{name}</li>)}
                </ul>
            )}
        </>
    );
}

function VerbalExplanation({data, copy, isSolutionView}: SceneProps) {
    return (
        <>
            <VerbalEvidence data={data} copy={copy} />
            <p className="font-semibold">Explain in words how the second quantity changes when the first changes.</p>
            {isSolutionView && (
                <p className="mt-4 rounded-xl bg-emerald-50 p-4 leading-relaxed" data-role="verbal-rule">
                    {copy.explain(data.amountPerInput, data.initialOutput)}
                </p>
            )}
        </>
    );
}

function TableExplanation({data, copy, isSolutionView}: SceneProps) {
    const {amountPerInput, initialOutput} = data;
    return (
        <>
            <p className="mb-3">{copy.background}</p>
            <table className="w-full border-collapse text-center">
                <thead className="bg-slate-100">
                    <tr>
                        <th scope="col" className="border border-slate-300 p-2">{copy.input}</th>
                        <th scope="col" className="border border-slate-300 p-2">
                            {copy.output}{copy.outputUnit === 'euros' ? ' (euros)' : ''}
                        </th>
                    </tr>
                </thead>
                <tbody className="font-mono">
                    {data.pairs.map(({input, output}) => (
                        <tr key={input} data-role="given-pair">
                            <td className="border border-slate-300 p-2">{input}</td>
                            <td className="border border-slate-300 p-2">{output}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
            <p className="mt-4 font-semibold">Explain the rule that gives the second quantity from the first. Check it against several rows.</p>
            {isSolutionView && (
                <div className="mt-4 rounded-xl bg-emerald-50 p-4" data-role="table-rule">
                    <p>{copy.explain(amountPerInput, initialOutput)}</p>
                    <ul className="mt-2 grid grid-cols-2 gap-2 font-mono">
                        {data.pairs.map(({input, output}) => (
                            <li key={input} data-role="checked-pair">
                                {`${input} × ${amountPerInput}${initialOutput ? ` + ${initialOutput}` : ''} = ${output}`}
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </>
    );
}

function ScalingProblem({data, copy, isSolutionView, viewId}: SceneProps & {viewId: string}) {
    const {scaling, context} = data;
    if (!scaling) throw new ViewValidationError(viewId, 'The scaling task needs a reference and an exact new corresponding quantity.');
    const {reference, target, factor} = scaling;
    const question = context === 'notebook-price'
        ? `How much do ${target.input} notebooks cost at the same price per notebook?`
        : `How many stickers are in ${target.input} packs of the same size?`;

    return (
        <>
            <div className="rounded-xl bg-slate-50 p-5 leading-relaxed">
                <p data-role="scaling-reference">{copy.observation(reference)}</p>
                <p className="mt-2 font-bold">{question}</p>
            </div>
            {isSolutionView && (
                <div className="mt-4 rounded-xl bg-emerald-50 p-4">
                    <p>The new input is {factor} times the given input. The output also scales by {factor}.</p>
                    <div className="mt-2 grid gap-2 font-mono text-lg">
                        <span data-role="scale-factor">{target.input} ÷ {reference.input} = {factor}</span>
                        <span data-role="scaled-output">{reference.output} × {factor} = {target.output}</span>
                    </div>
                    <p className="mt-2 font-bold" data-role="scale-answer">{copy.observation(target)}</p>
                </div>
            )}
        </>
    );
}

interface SceneProps {
    data: EverydayQuantityRuleProblem;
    copy: ContextCopy;
    isSolutionView: boolean;
}

interface EverydayQuantityRuleViewProps {
    data: EverydayQuantityRuleProblem;
    task: 'roles' | 'verbal-rule' | 'table-rule' | 'scale';
    seed: number;
    isSolutionView: boolean;
    viewId: string;
}

export function EverydayQuantityRuleView({data, task, seed, isSolutionView, viewId}: EverydayQuantityRuleViewProps) {
    if (!isEverydayQuantityRuleProblem(data)) {
        throw new ViewValidationError(viewId, 'The quantities must form one exact everyday rule.');
    }
    const props = {data, copy: contexts[data.context], isSolutionView};
    return (
        <main className="w-[660px] max-w-full rounded-2xl bg-white p-8 font-sans text-base text-slate-800">
            {task === 'roles' && <QuantityRoles {...props} seed={seed} />}
            {task === 'verbal-rule' && <VerbalExplanation {...props} />}
            {task === 'table-rule' && <TableExplanation {...props} />}
            {task === 'scale' && <ScalingProblem {...props} viewId={viewId} />}
        </main>
    );
}
