/** The standard units used for elementary measurement and Euro pricing. */
export const standardUnitsByCategory = {
    price: ['euro', 'cent'],
    length: ['kilometer', 'meter', 'centimeter'],
    duration: ['hour', 'minute', 'second'],
    capacity: ['liter', 'milliliter'],
    mass: ['kilogram', 'gram']
} as const;

export type StandardUnitCategory = keyof typeof standardUnitsByCategory;
export type StandardUnitId = typeof standardUnitsByCategory[StandardUnitCategory][number];

/**
 * One count in the target quantity category, with all units from that
 * category and one distinct candidate from each other category.
 */
export type StandardUnitCategoryProblem = Readonly<{
    kind: 'standard-unit-category';
    category: StandardUnitCategory;
    value: number;
    candidateUnits: readonly StandardUnitId[];
}>;
