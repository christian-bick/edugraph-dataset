import {type StandardUnitCategoryProblem, standardUnitsByCategory} from '../standard-unit-categories.ts';

export function isStandardUnitCategoryProblem(value: unknown): value is StandardUnitCategoryProblem {
    if (!value || typeof value !== 'object') return false;
    const data = value as Partial<StandardUnitCategoryProblem>;
    const {category, candidateUnits} = data;
    if (data.kind !== 'standard-unit-category' || typeof category !== 'string'
        || !Object.hasOwn(standardUnitsByCategory, category)
        || !Number.isSafeInteger(data.value) || !data.value || data.value < 1
        || !Array.isArray(candidateUnits)) return false;

    const groups = Object.entries(standardUnitsByCategory);
    const distinct = new Set(candidateUnits);
    return candidateUnits.length === standardUnitsByCategory[category].length + groups.length - 1
        && distinct.size === candidateUnits.length
        && groups.every(([group, units]) => units.filter(unit => distinct.has(unit)).length
            === (group === category ? units.length : 1));
}
