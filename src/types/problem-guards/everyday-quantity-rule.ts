import type {EverydayQuantityPair, EverydayQuantityRuleProblem} from '../everyday-quantity-rules.ts';

const isQuantity = (value: unknown): value is number =>
    typeof value === 'number' && Number.isSafeInteger(value) && value >= 1 && value <= 100;

function isPair(value: unknown): value is EverydayQuantityPair {
    if (!value || typeof value !== 'object') return false;
    const data = value as Partial<EverydayQuantityPair>;
    return isQuantity(data.input) && isQuantity(data.output);
}

export function isEverydayQuantityRuleProblem(value: unknown): value is EverydayQuantityRuleProblem {
    if (!value || typeof value !== 'object') return false;
    const {kind, context, amountPerInput, initialOutput, pairs, scaling} = value as Partial<EverydayQuantityRuleProblem>;
    const direct = context === 'notebook-price' || context === 'sticker-packs';
    const hasStartingAmount = context === 'weekly-savings' || context === 'library-shelf';
    if (kind !== 'everyday-quantity-rule' || !(direct || hasStartingAmount) || !isQuantity(amountPerInput)
        || (direct ? initialOutput !== 0 : !isQuantity(initialOutput)) || initialOutput === undefined
        || !Array.isArray(pairs) || pairs.length !== 4) return false;
    if (!Array.from(pairs).every((pair, index) => isPair(pair)
        && (index === 0 || pair.input > pairs[index - 1]!.input)
        && pair.output === initialOutput + amountPerInput * pair.input)) return false;
    const [first, , , last] = pairs;
    if (last.output <= 20) return false;
    if (scaling === undefined) return true;

    return direct && scaling !== null && isPair(scaling.reference) && isPair(scaling.target)
        && isQuantity(scaling.factor) && scaling.factor >= 2
        && scaling.reference.input === first.input && scaling.reference.output === first.output
        && scaling.target.input > last.input
        && scaling.target.input === scaling.reference.input * scaling.factor
        && scaling.target.output === scaling.reference.output * scaling.factor;
}
