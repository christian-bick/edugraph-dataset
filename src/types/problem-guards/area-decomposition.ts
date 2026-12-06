import type {AreaDecompositionProblem} from '../problems.ts';

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null;
const integerBetween = (value: unknown, min: number, max: number): value is number =>
    typeof value === 'number' && Number.isInteger(value) && value >= min && value <= max;

export function isAreaDecompositionProblem(input: unknown): input is AreaDecompositionProblem {
    if (!isRecord(input)) return false;
    const {leftWidth, rightWidth, leftArea, rightArea, totalArea} = input;
    if (!integerBetween(leftWidth, 2, 3) || !integerBetween(rightWidth, 2, 3)) return false;
    if (input.kind === 'rectilinear') {
        return integerBetween(input.totalHeight, 3, 5) && integerBetween(input.bottomHeight, 1, input.totalHeight - 1)
            && leftArea === leftWidth * input.totalHeight && rightArea === rightWidth * input.bottomHeight
            && totalArea === leftArea + rightArea;
    }
    return input.kind === 'distributive' && integerBetween(input.height, 2, 5) && input.totalWidth === leftWidth + rightWidth
        && leftArea === leftWidth * input.height && rightArea === rightWidth * input.height && totalArea === leftArea + rightArea;
}
