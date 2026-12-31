import {createRoot} from 'react-dom/client';
import type {FiniteChoiceProductContext, FiniteChoiceProductProblem} from '../../../../types/finite-choice-product.ts';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isFiniteChoiceProduct} from '../../../../types/problem-guards/finite-choice-product.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {type SystematicListAndCountViewConfig, SystematicListAndCountViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'systematic-list-and-count';

const situations = {
    picnic: {title: 'Pack a picnic snack', singular: 'snack', plural: 'snacks', categories: ['Fruit', 'Drink']},
    outfit: {title: 'Put together an outfit', singular: 'outfit', plural: 'outfits', categories: ['Shirt', 'Hat']},
    bookmark: {title: 'Design a bookmark', singular: 'bookmark', plural: 'bookmarks', categories: ['Paper color', 'Sticker']}
} as const satisfies Record<FiniteChoiceProductContext, {
    title: string; singular: string; plural: string; categories: readonly [string, string]
}>;

function ChoiceGroup({title, choices}: {title: string; choices: readonly string[]}) {
    return (
        <section className="rounded-lg border border-sky-200 bg-sky-50 p-3" aria-label={`${title} choices`}>
            <h2 className="font-bold text-sky-950">{title}</h2>
            <ul className="mt-2 flex flex-wrap gap-2 text-base">
                {choices.map(option => <li key={option} className="rounded-md border border-sky-200 bg-white px-2.5 py-1">{option}</li>)}
            </ul>
        </section>
    );
}

function CombinationGrid({data, categories}: {data: FiniteChoiceProductProblem; categories: readonly [string, string]}) {
    const [first, second] = data.choices;
    return (
        <div className="overflow-x-auto">
            <table className="w-full border-collapse bg-white text-center text-sm" aria-label="All possible combinations" data-role="complete-product">
                <thead className="bg-emerald-100">
                    <tr>
                        <th className="border border-emerald-200 p-2" scope="col">{categories.join(' / ')}</th>
                        {second.map(option => <th key={option} className="border border-emerald-200 p-2" scope="col">{option}</th>)}
                    </tr>
                </thead>
                <tbody>
                    {first.map((option, row) => (
                        <tr key={option}>
                            <th className="border border-emerald-200 bg-emerald-50 p-2" scope="row">{option}</th>
                            {data.combinations.filter(([firstIndex]) => firstIndex === row).map(([firstIndex, secondIndex]) => (
                                <td key={secondIndex} data-pair={`${firstIndex},${secondIndex}`} className="border border-emerald-200 p-2">
                                    <span className="block font-medium">{first[firstIndex]}</span>
                                    <span className="block">{`+ ${second[secondIndex]}`}</span>
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

export function SystematicListAndCountCore({payload}: {
    config: SystematicListAndCountViewConfig;
    payload: ViewRenderPayload<typeof VIEW_ID>;
}) {
    const {problem: {data}, isSolutionView} = payload;
    validateProblemData(VIEW_ID, data, ['kind', 'context', 'choices', 'combinations', 'total']);
    if (!isFiniteChoiceProduct(data)) {
        throw new ViewValidationError(VIEW_ID, 'Expected two groups of distinct choices and every pair exactly once.');
    }

    const {title, singular, plural, categories} = situations[data.context];
    const [first, second] = data.choices;
    return (
        <ExerciseCard title={title}>
            <p>{`Choose 1 ${categories[0].toLowerCase()} and 1 ${categories[1].toLowerCase()} for each ${singular}.`}</p>
            <div className="grid gap-3 min-[520px]:grid-cols-2">
                <ChoiceGroup title={categories[0]} choices={first} />
                <ChoiceGroup title={categories[1]} choices={second} />
            </div>
            {isSolutionView ? (
                <WorkedAnswer>
                    <CombinationGrid data={data} categories={categories} />
                    <p>Each row pairs one option from the first group with every option from the second group.</p>
                    <p className="font-bold text-emerald-950" data-role="product-cardinality">
                        {`${first.length} × ${second.length} = ${data.total} different ${plural}.`}
                    </p>
                </WorkedAnswer>
            ) : (
                <p className="font-semibold">{`Make a list, grid, or tree showing each possible ${singular} exactly once. How many different ${plural} can you make?`}</p>
            )}
        </ExerciseCard>
    );
}

export const SystematicListAndCount = withConfig(SystematicListAndCountViewSchema, SystematicListAndCountCore);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<SystematicListAndCount payload={payload} />);
    };
}
