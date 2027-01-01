import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {contrastingVariableValues, isContrastingRandomVariablesProblem} from '../../../types/problem-guards/contrasting-random-variables.ts';
import {ContrastingRandomVariablesGenerator} from './generator.ts';

it('generates countable and continuous models whose fixed-precision readout probabilities agree', () => {
    const generator = new ContrastingRandomVariablesGenerator();
    const settings = new Set<string>();
    for (let seed = 0; seed < 100; seed++) {
        setSeed(seed);
        const {data} = generator.generate();
        expect(isContrastingRandomVariablesProblem(data)).toBe(true);
        settings.add(data.quantity + '/' + data.presetCount);
        const model = contrastingVariableValues(data);
        const {continuousLowerHundredths: lower, continuousUpperHundredths: upper} = model;
        const numberOfHundredths = upper - lower;
        expect(numberOfHundredths).toBe(10 * data.presetCount);
        expect(model.presetsTenths).toHaveLength(data.presetCount);
        expect(new Set(model.recordedTenths).size).toBeGreaterThanOrEqual(3);
        expect(model.focusUpperHundredths - model.focusLowerHundredths).toBe(10);
        expect(model.recordedTenths).toContain(model.focusTenths);

        const rounded = new Map<number, number>();
        for (let raw = lower; raw < upper; raw++) {
            const displayed = Math.floor((raw + 5) / 10);
            rounded.set(displayed, (rounded.get(displayed) ?? 0) + 1);
        }
        expect([...rounded.keys()]).toEqual(model.presetsTenths);
        expect([...rounded.values()]).toEqual(model.presetsTenths.map(() => numberOfHundredths / data.presetCount));
    }
    expect(settings.size).toBe(12);
});

it('rejects a missing, repeated-only or out-of-interval display witness', () => {
    const valid = {kind: 'contrasting-random-variables', quantity: 'length', firstPresetTenths: 45, presetCount: 5,
        recordedPresetOffsets: [2, 1, 4, 2]} as const;
    expect(isContrastingRandomVariablesProblem(valid)).toBe(true);
    expect(contrastingVariableValues(valid)).toEqual({
        presetsTenths: [45, 46, 47, 48, 49], recordedTenths: [47, 46, 49, 47], focusTenths: 47,
        continuousLowerHundredths: 445, continuousUpperHundredths: 495, focusLowerHundredths: 465, focusUpperHundredths: 475
    });
    expect(isContrastingRandomVariablesProblem({...valid, recordedPresetOffsets: [5, 1, 2, 3]})).toBe(false);
    expect(isContrastingRandomVariablesProblem({...valid, recordedPresetOffsets: [0, 0, 0, 0]})).toBe(false);
    expect(isContrastingRandomVariablesProblem({...valid, presetCount: 0})).toBe(false);
});
