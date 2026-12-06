import {random} from '../../../lib/random.ts';
import type {SignedAffineQuantityProblem} from '../../../types/problems.ts';
import {affineRule} from '../../../types/problem-guards/grade-08-functions-statistics.ts';

const families = [
    {input: {name: 'Elapsed time', unit: 'hours'}, output: {name: 'Air temperature', unit: '°C'}},
    {input: {name: 'Elapsed time', unit: 'seconds'}, output: {name: 'Height relative to a marker', unit: 'meters'}},
    {input: {name: 'Elapsed time', unit: 'minutes'}, output: {name: 'Position relative to a checkpoint', unit: 'meters'}}
] as const;
const integer = (low: number, high: number) => low + Math.floor(random() * (high - low + 1));

export function drawSignedAffineQuantity(source: SignedAffineQuantityProblem['source']): SignedAffineQuantityProblem {
    const quantities = families[integer(0, families.length - 1)]!;
    const slope = integer(-4, 4) / 2;
    const magnitude = integer(2, 6);
    const intercept = (integer(0, 1) === 0 ? -1 : 1) * magnitude;
    const firstInput = integer(1, 2);
    const secondInput = firstInput + 2;
    const relation = affineRule(slope, intercept, [0, firstInput, secondInput, secondInput + 1]);
    const [initial, first, second] = relation.points;
    return {
        kind: 'signed-affine-quantity', source, ...quantities, relation,
        parameterWitness: {initial: initial!, first: first!, second: second!,
            inputDifference: second!.x - first!.x, outputDifference: second!.y - first!.y}
    };
}
