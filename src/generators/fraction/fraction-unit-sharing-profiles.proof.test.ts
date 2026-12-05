import {Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {unitSharingChoices} from './fraction-unit-sharing-profiles.ts';

const denominators = new Map([
    [2, Scope.HalfFractions], [3, Scope.ThirdFractions], [4, Scope.QuarterFractions],
    [6, Scope.SixthFractions], [8, Scope.EighthFractions], [10, Scope.TenthFractions]
]);
const rangeLabels = new Map([[5, Scope.NumbersSmaller5], [10, Scope.NumbersSmaller10],
    [20, Scope.NumbersSmaller20], [100, Scope.NumbersSmaller100]]);

it('preserves the full ordered support, exact claims and uniform conditional mass of each sharing band and witness', () => {
    for (const [contract, bands] of [['partition', [5, 10, 20, 100]], ['sharing', [5, 10]]] as const) {
        for (const [index, upper] of bands.entries()) {
            for (const [relation, area] of [['unit-dividend-basic', undefined], ['unit-dividend-equation', Area.Equation],
                ['unit-dividend-inverse', Area.Multiplication]] as const) {
                const profiles = unitSharingChoices[contract].filter(({value}) => value.upper === upper && value.relation === relation);
                const expected = new Set<string>();
                for (let b = 2; b <= 6; b++) for (let n = 2; n <= 6; n++) {
                    const witness = contract === 'partition' ? b * n : n;
                    if (witness > (bands[index - 1] ?? 0) && witness <= upper) expected.add(`${b}/${n}`);
                }
                const seen = new Set<string>();
                for (const {labels, value, mass} of profiles) {
                    expect(mass / value.pairs.length).toBeCloseTo(1 / expected.size, 14);
                    for (const [b, n] of value.pairs) {
                        const key = `${b}/${n}`;
                        expect(seen.has(key)).toBe(false);
                        seen.add(key);
                        const expectedLabels = [rangeLabels.get(upper), Scope.IntegerNumbers, Scope.UnitFractions,
                            denominators.get(b), denominators.get(b * n), area,
                            relation === 'unit-dividend-inverse' ? Scope.NonUnitFractions : undefined];
                        expect(new Set(labels)).toEqual(new Set(expectedLabels.filter(Boolean)));
                    }
                }
                expect(seen).toEqual(expected);
            }
        }
    }
});
