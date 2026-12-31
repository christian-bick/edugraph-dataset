import {validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {ProportionalityCandidateProblem} from '../../../types/problems.ts';
import {makeCoordinateAxis, makeCoordinatePoint} from '../../coordinate/coordinate-helpers.ts';
import {makeSignedRational} from '../../number/signed-rational-helpers.ts';
import {ProportionalityCandidatesGeneratorSchema, type ProportionalityCandidatesGeneratorConfig} from './spec.ts';

// Only y = 3x² at x = 1.5 exceeds five. An unused tick on the axis is not an assessed value.
const candidates = [1, 2, 3].flatMap(coefficient => [2, 3].flatMap(halves =>
    ([1, 2] as const).map(exponent => ({coefficient, halves, exponent}))));

export class ProportionalityCandidatesGenerator implements
    ProblemGenerator<ProportionalityCandidateProblem, ProportionalityCandidatesGeneratorConfig> {
    type: AbstractProblem['type'] = 'arithmetic';
    schema = ProportionalityCandidatesGeneratorSchema;

    generate(config: ProportionalityCandidatesGeneratorConfig): ProblemStub<ProportionalityCandidateProblem> {
        validateConfigFields('proportionality-candidates', config, ['range']);
        const index = config.range === 10 ? candidates.length - 1 : Math.floor(random() * (candidates.length - 1));
        const {coefficient, halves, exponent} = candidates[index]!;
        const lastYTick = exponent === 1 ? 2 * halves : halves * halves;
        const axes = {
            x: makeCoordinateAxis(makeSignedRational(1, 4), 0, 2 * halves, 'decimal'),
            y: makeCoordinateAxis(makeSignedRational(coefficient, 4), 0, halves * halves, 'decimal')
        };
        const start = makeCoordinatePoint('origin', axes, 0, 0);
        const halfInput = makeCoordinatePoint('half-input', axes, 2, exponent === 1 ? 2 : 1);
        const end = makeCoordinatePoint('last-input', axes, 2 * halves, lastYTick);
        // A straight line uses its midpoint. For x², the middle control lies on the horizontal axis.
        const control = makeCoordinatePoint('control', axes, halves, exponent === 1 ? halves : 0);
        return {data: {
            kind: 'proportionality-candidate',
            coefficient: makeSignedRational(coefficient, 1),
            exponent,
            axes,
            table: [
                {rowId: start.id, point: start},
                {rowId: halfInput.id, point: halfInput},
                {rowId: end.id, point: end}
            ],
            curve: {start, control, end},
            proportionClassification: {
                kind: exponent === 1 ? 'constant-ratio' : 'different-ratios',
                ratioChecks: [
                    {rowId: halfInput.id, ratio: makeSignedRational(coefficient, exponent === 1 ? 1 : 2)},
                    {rowId: end.id, ratio: makeSignedRational(coefficient * (exponent === 1 ? 1 : halves), exponent === 1 ? 1 : 2)}
                ]
            }
        }};
    }
}
