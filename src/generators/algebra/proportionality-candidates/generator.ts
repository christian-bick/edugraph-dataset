import {validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {ProportionalityCandidateProblem} from '../../../types/problems.ts';
import {makeCoordinateAxis, makeCoordinatePoint} from '../../coordinate/coordinate-helpers.ts';
import {makeSignedRational} from '../../number/signed-rational-helpers.ts';
import {ProportionalityCandidatesGeneratorSchema, type ProportionalityCandidatesGeneratorConfig} from './spec.ts';

const coefficients = [1, 2, 3] as const;
const endpointHalves = [2, 3] as const;

export class ProportionalityCandidatesGenerator implements
    ProblemGenerator<ProportionalityCandidateProblem, ProportionalityCandidatesGeneratorConfig> {
    type: AbstractProblem['type'] = 'arithmetic';
    schema = ProportionalityCandidatesGeneratorSchema;

    generate(config: ProportionalityCandidatesGeneratorConfig): ProblemStub<ProportionalityCandidateProblem> {
        validateConfigFields('proportionality-candidates', config, []);
        const coefficient = coefficients[Math.floor(random() * coefficients.length)]!;
        const halves = endpointHalves[Math.floor(random() * endpointHalves.length)]!;
        const lastYTick = halves * halves;
        const axes = {
            x: makeCoordinateAxis(makeSignedRational(1, 4), 0, 2 * halves, 'decimal'),
            y: makeCoordinateAxis(makeSignedRational(coefficient, 4), 0, lastYTick, 'decimal')
        };
        const start = makeCoordinatePoint('origin', axes, 0, 0);
        const halfInput = makeCoordinatePoint('half-input', axes, 2, 1);
        const end = makeCoordinatePoint('last-input', axes, 2 * halves, lastYTick);
        // The middle control at (endpoint/2, 0) parameterizes (endpoint × t, coefficient × endpoint² × t²).
        const control = makeCoordinatePoint('control', axes, halves, 0);
        return {data: {
            kind: 'nonlinear-proportionality-candidate',
            coefficient: makeSignedRational(coefficient, 1),
            axes,
            table: [
                {rowId: start.id, point: start},
                {rowId: halfInput.id, point: halfInput},
                {rowId: end.id, point: end}
            ],
            curve: {start, control, end},
            proportionClassification: {
                kind: 'different-ratios',
                ratioChecks: [
                    {rowId: halfInput.id, ratio: makeSignedRational(coefficient, 2)},
                    {rowId: end.id, ratio: makeSignedRational(coefficient * halves, 2)}
                ]
            }
        }};
    }
}
