import {describe, expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import type {ExactMatrix} from '../../../types/square-matrix-problems.ts';
import {addAffineScalars, affineScalar} from '../../../types/problem-guards/algebra-affine.ts';
import {isFiniteStateTransitionProblem} from '../../../types/problem-guards/finite-state-transition.ts';
import {integerMatrixAsExact} from '../../../types/problem-guards/matrix-linear-system.ts';
import {multiplyExactMatrices} from '../../../types/problem-guards/square-matrix.ts';
import {FiniteStateTransitionsGenerator} from './generator.ts';

const generator = new FiniteStateTransitionsGenerator();
const q = (n: number) => affineScalar(BigInt(n), 1n);
function verifyProbabilityRows(rows: ExactMatrix) {
    for (const row of rows) {
        expect(row.every(value => value.numerator >= 0)).toBe(true);
        expect(row.reduce(addAffineScalars, q(0))).toEqual(q(1));
    }
}

describe('finite-state transitions', () => {
    it('calculates exact repeated matrix powers and applies the initial row', () => {
        const stepCounts = new Set<number>();
        const families = new Set<string>();
        for (let seed = 0; seed < 80; seed++) {
            setSeed(seed);
            const {data} = generator.generate({profile: 'power'});
            expect(isFiniteStateTransitionProblem(data)).toBe(true);
            if (data.kind !== 'matrix-power-prediction') throw new Error('Expected matrix power data.');
            const {initial, transition, steps, powers, distribution, model} = data;
            stepCounts.add(steps);
            families.add(model.family);
            verifyProbabilityRows(transition);
            for (const power of powers) verifyProbabilityRows(power);
            expect(powers).toHaveLength(steps);
            let row = [initial];
            for (let i = 0; i < steps; i++) row = [...multiplyExactMatrices(row, transition)];
            expect(row[0]).toEqual(distribution);
            expect(isFiniteStateTransitionProblem({...data, powers: powers.slice(1)})).toBe(false);
            expect(isFiniteStateTransitionProblem({...data, distribution: []})).toBe(false);
        }
        expect([...stepCounts].sort()).toEqual([2, 3, 4]);
        expect(families.size).toBe(2);
    });

    it('provides both common and start-dependent valid limiting distributions', () => {
        const dependencies = new Set<boolean>();
        for (let seed = 0; seed < 48; seed++) {
            setSeed(seed);
            const {data} = generator.generate({profile: 'limit'});
            expect(isFiniteStateTransitionProblem(data)).toBe(true);
            if (data.kind !== 'limiting-matrix-interpretation') throw new Error('Expected limit data.');
            const {transition, limit, model} = data;
            verifyProbabilityRows(limit);
            expect(multiplyExactMatrices(transition, limit)).toEqual(limit);
            expect(multiplyExactMatrices(limit, transition)).toEqual(limit);
            const dependent = JSON.stringify(limit[0]) !== JSON.stringify(limit.at(-1));
            expect(dependent).toBe(model.family === 'absorbing');
            dependencies.add(dependent);
            expect(isFiniteStateTransitionProblem({...data, model: {family: 'swap'}})).toBe(false);
            expect(isFiniteStateTransitionProblem({...data, focus: [0, transition.length]})).toBe(false);
        }
        expect(dependencies.size).toBe(2);
    });

    it('holds both stationary cases fixed and the swap alternates odd and even powers', () => {
        const families = new Set<string>();
        for (let seed = 0; seed < 48; seed++) {
            setSeed(seed);
            const {data} = generator.generate({profile: 'invariant'});
            expect(isFiniteStateTransitionProblem(data)).toBe(true);
            if (data.kind !== 'invariant-distribution-interpretation') throw new Error('Expected invariant distribution.');
            const {stationary, transition, evenPower, model} = data;
            families.add(model.family);
            verifyProbabilityRows([stationary]);
            expect(multiplyExactMatrices([stationary], transition)).toEqual([stationary]);
            if (model.family === 'swap') {
                expect(stationary).toEqual([affineScalar(1n, 2n), affineScalar(1n, 2n)]);
                expect(evenPower).toEqual(integerMatrixAsExact([[1, 0], [0, 1]]));
                expect(multiplyExactMatrices(transition, evenPower)).toEqual(transition);
            }
            expect(isFiniteStateTransitionProblem({...data, stationary: [q(1), q(0)]})).toBe(false);
        }
        expect(families.size).toBe(2);
    });

    it('rejects missing and unsupported profile choices', () => {
        expect(() => generator.generate({} as never)).toThrow();
        expect(() => generator.generate({profile: 'arbitrary'} as never)).toThrow();
    });
});
