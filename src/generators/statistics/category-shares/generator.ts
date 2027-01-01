import {random} from '../../../lib/random.ts';
import type {CategorySharesProblem} from '../../../types/category-shares.ts';
import type {ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import {type CategorySharesGeneratorConfig, CategorySharesGeneratorSchema} from './spec.ts';

const contexts = [
    {context: 'Favorite school club', names: ['Drama', 'Sports', 'Art', 'Chess']},
    {context: 'Ways to arrive at school', names: ['Bus', 'Bike', 'Walk', 'Car']},
    {context: 'Borrowed library books', names: ['Mystery', 'Science', 'Comics', 'Poetry']},
    {context: 'Fruit chosen at lunch', names: ['Apples', 'Pears', 'Plums', 'Grapes']}
] as const;
const distributions = [[3, 5, 6, 6], [4, 4, 5, 7], [2, 4, 6, 8], [5, 3, 5, 7], [5, 7, 3, 9], [3, 7, 8, 6], [4, 6, 8, 6]] as const;
const indices = [0, 1, 2, 3] as const;
const draw = <T>(values: readonly T[]): T => values[Math.floor(random() * values.length)]!;

export class CategorySharesGenerator implements ProblemGenerator<CategorySharesProblem, CategorySharesGeneratorConfig> {
    type = 'statistics' as const;
    schema = CategorySharesGeneratorSchema;

    generate(): ProblemStub<CategorySharesProblem> {
        const {context, names} = draw(contexts);
        const counts = draw(distributions);
        const offset = draw(indices);
        const category = (index: number) => ({name: names[index]!, count: counts[(index + offset) % 4]!});
        return {data: {kind: 'category-shares', context, categories: [category(0), category(1), category(2), category(3)],
            focus: draw(indices)}};
    }
}
