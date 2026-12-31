import {Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {offsetWidths} from './counting-offset-compatibility.ts';
import {placeValueOffsetRangeProfiles, placeValueOffsetStarts} from './place-value-offset-domain.ts';

it('proves both widths stay fixed across every feasible start including starts smaller than the step', () => {
    const min = [Scope.SingleDigitSmallestOperand, Scope.TwoDigitSmallestOperand, Scope.ThreeDigitSmallestOperand];
    const max = [Scope.SingleDigitLargestOperand, Scope.TwoDigitLargestOperand, Scope.ThreeDigitLargestOperand];
    for (const step of [10, 100] as const) for (const {range} of placeValueOffsetRangeProfiles(step)) {
        for (const direction of ['inc', 'dec'] as const) for (const requireZero of [true, false]) {
            for (const operandProfile of ['unrestricted', 'two-digit', 'three-digit'] as const) {
                const starts = placeValueOffsetStarts(step, range, direction, operandProfile, requireZero);
                if (!starts.length) continue;
                const actual = offsetWidths(step, {range, direction, requireZero, operandProfile});
                for (const start of starts) {
                    const widths = [String(step).length, String(start).length].sort();
                    expect(actual).toEqual([min[widths[0]! - 1], max[widths[1]! - 1]].sort());
                }
            }
        }
    }
});
