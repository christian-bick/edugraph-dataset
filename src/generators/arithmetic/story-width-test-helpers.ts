import type {StoryOperations} from './story-operand-widths.ts';

const digits = (value: number) => Math.min(5, String(value).length);

/** Reconstruct expected claims from the problem values, independently of interval selection. */
export function checkStoryWidths(key: string, operations: StoryOperations, a: number, b: number, c: number, intermediate: number) {
    const largest = digits(Math.max(a, b, c));
    if (operations[0] !== 'division' && operations[1] !== 'division') {
        if (key !== largest + '//') throw new Error('Incorrect operand widths: ' + key);
        return;
    }
    const divisionSteps = [[a, b], [intermediate, c]].filter((_, index) => operations[index] === 'division');
    const role = (index: number) => [...new Set(divisionSteps.map(step => digits(step[index]!)))].sort().join('');
    if (key !== [largest, role(0), role(1)].join('/')) throw new Error('Incorrect operand widths: ' + key);
}
