export type CategoryShare = Readonly<{name: string; count: number}>;
export type CategorySharesProblem = Readonly<{
    kind: 'category-shares';
    context: string;
    categories: readonly [CategoryShare, CategoryShare, CategoryShare, CategoryShare];
    focus: 0 | 1 | 2 | 3;
}>;

export const categoryTotal = (categories: readonly CategoryShare[]): number =>
    categories.reduce((total, category) => total + category.count, 0);
