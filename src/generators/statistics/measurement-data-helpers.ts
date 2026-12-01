import {random} from '../../lib/random.ts';
import {chooseWeightedIndex} from '../../lib/weighted-choice.ts';
import {MeasurementObservation} from '../../types/problems.ts';

const objects: MeasurementObservation['object'][] = ['pencil', 'crayon', 'ribbon', 'key', 'brush', 'block'];

const shuffle = <T>(values: T[]): T[] => {
    for (let index = values.length - 1; index > 0; index--) {
        const swapIndex = Math.floor(random() * (index + 1));
        [values[index], values[swapIndex]] = [values[swapIndex]!, values[index]!];
    }
    return values;
};

const makeObservations = (lengths: readonly number[]): MeasurementObservation[] =>
    objects.map((object, index) => ({object, value: lengths[index]!}));

export const makeHalfUnitObservations = (): MeasurementObservation[] => {
    const repeatedHalf = (2 + Math.floor(random() * 6)) * 2 + 1;
    const wholeUnit = (2 + Math.floor(random() * 7)) * 2;
    const halfUnits = shuffle([
        repeatedHalf, repeatedHalf, wholeUnit,
        ...Array.from({length: objects.length - 3}, () => 4 + Math.floor(random() * 13))
    ]);
    return makeObservations(halfUnits.map(value => value / 2));
};

export const makeEighthUnitObservations = (): MeasurementObservation[] => {
    const axisStartEighths = (1 + Math.floor(random() * 2)) * 8;
    const interiorOffset = 5 + Math.floor(random() * 10);
    const offsets = shuffle([1, 2, 4, 4, interiorOffset, 16]);
    return makeObservations(offsets.map(offset => (axisStartEighths + offset) / 8));
};

export const makeQuarterUnitObservations = (): MeasurementObservation[] => {
    const quarterUnits = [
        (2 + Math.floor(random() * 6)) * 4 + 1,
        (2 + Math.floor(random() * 6)) * 4 + 2,
        ...Array.from({length: objects.length - 2}, () => 8 + Math.floor(random() * 25))
    ];
    return makeObservations(quarterUnits.map(value => value / 4));
};

export const makeWholeUnitObservations = (): MeasurementObservation[] =>
    makeObservations(objects.map(() => 2 + Math.floor(random() * 9)));

/** Conditional native quarter draw; every old ordered tail has its original relative mass. */
export const makeProfiledQuarterUnitObservations = (hasWholeMeasurements: boolean): MeasurementObservation[] => {
    const first = (2 + Math.floor(random() * 6)) * 4 + 1;
    const second = (2 + Math.floor(random() * 6)) * 4 + 2;
    const whole = Array.from({length: 7}, (_, index) => 8 + 4 * index);
    const fractional = Array.from({length: 25}, (_, index) => 8 + index).filter(value => value % 4 !== 0);
    const masks = hasWholeMeasurements ? Array.from({length: 15}, (_, index) => index + 1) : [0];
    const mass = (mask: number) => Array.from({length: 4}, (_, index) => mask & (1 << index) ? 7 : 18)
        .reduce((product, count) => product * count, 1);
    const mask = masks[chooseWeightedIndex(masks.map(mass), random)]!;
    const tail = Array.from({length: 4}, (_, index) => {
        const pool = mask & (1 << index) ? whole : fractional;
        return pool[Math.floor(random() * pool.length)]!;
    });
    return makeObservations([first, second, ...tail].map(value => value / 4));
};
