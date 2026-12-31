import type {ArithmeticPropertyProblem} from './problems.ts';

type OperandIndex = 0 | 1 | 2;
type OperandOrder = readonly [OperandIndex, OperandIndex, OperandIndex];
type Operands = readonly [number, number, number];

type Reordering = Readonly<{preferredOrder: OperandOrder; originalOrder: OperandOrder}>;
export type ArithmeticPropertyShortcutEvidence =
    | (Reordering & Readonly<{reason: 'round-sum' | 'double' | 'power-of-ten-product'}>)
    | (Reordering & Readonly<{reason: 'fewer-digit-products'; preferredCount: number; originalCount: number}>)
    | Readonly<{reason: 'single-digit-products' | 'tens-and-ones-products'}>;

const isRound = (value: number) => value >= 10 && value % 10 === 0;
const isPowerOfTen = (value: number) => value === 10 || value === 100;
const nontrivialDigits = (value: number) => [...String(value)].filter(digit => digit !== '0' && digit !== '1').length;
const digitProductCount = (left: number, right: number) => nontrivialDigits(left) * nontrivialDigits(right);

function sumEvidence(operands: Operands, orders: readonly OperandOrder[]): ArithmeticPropertyShortcutEvidence | undefined {
    const preference = ([first, second]: OperandOrder) => {
        const left = operands[first], right = operands[second];
        if (isRound(left + right)) return 0;
        return left === right ? 1 : 2;
    };
    const preferredOrder = orders.find(order => preference(order) === 0) ?? orders.find(order => preference(order) === 1);
    if (!preferredOrder) return;
    const originalOrder = orders.find(order => preference(order) > preference(preferredOrder));
    if (originalOrder) return {preferredOrder, originalOrder, reason: preference(preferredOrder) === 0 ? 'round-sum' : 'double'};
}

function productEvidence(operands: Operands, orders: readonly OperandOrder[]): ArithmeticPropertyShortcutEvidence | undefined {
    const finishesByScaling = ([first, second]: OperandOrder) => isPowerOfTen(operands[first] * operands[second]);
    const scalingOrder = orders.find(finishesByScaling);
    const originalScalingOrder = orders.find(order => !finishesByScaling(order));
    if (scalingOrder && originalScalingOrder) {
        return {preferredOrder: scalingOrder, originalOrder: originalScalingOrder, reason: 'power-of-ten-product'};
    }

    // Count multiplication facts in the two ordered steps, ignoring digit
    // products by zero or one and whole-place shifts.
    const count = ([first, second, remaining]: OperandOrder) => digitProductCount(operands[first], operands[second])
        + digitProductCount(operands[first] * operands[second], operands[remaining]);
    const preferredOrder = orders.reduce((best, order) => count(order) < count(best) ? order : best);
    const originalOrder = orders.find(order => count(order) > count(preferredOrder));
    if (originalOrder) {
        return {preferredOrder, originalOrder, reason: 'fewer-digit-products',
            preferredCount: count(preferredOrder), originalCount: count(originalOrder)};
    }
}

/** Find a valid law-preserving rewrite with a concrete advantage in the resulting calculation. */
export function propertyShortcutEvidence(data: ArithmeticPropertyProblem): ArithmeticPropertyShortcutEvidence | undefined {
    const {num1, num2, num3} = data;
    if (data.propertyLaw === 'distributive') {
        const [left, right] = data.partialProducts;
        if (num1 < 2 || data.combinedFactor < 11 || isRound(data.combinedFactor) || left % 10 + right % 10 >= 10) return;
        if (num2 < 10 && num3 < 10) return {reason: 'single-digit-products'};
        if (num2 < 10 && isRound(num3) || num3 < 10 && isRound(num2)) return {reason: 'tens-and-ones-products'};
        return;
    }

    const operands = [num1, num2, num3] as const;
    const orders: OperandOrder[] = [[0, 1, 2], [1, 2, 0]];
    if (data.propertyLaw === 'commutative') orders.push([0, 2, 1]);
    if (data.operation === 'addition') return sumEvidence(operands, orders);
    if (Math.min(...operands) >= 2) return productEvidence(operands, orders);
}
