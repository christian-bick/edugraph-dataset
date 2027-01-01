import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import {linePositionWitness, type PlaneLinePositionProof} from '../../../types/plane-line-position-proof.ts';
import type {PlaneAngleTheoremProblem} from '../../../types/problems.ts';
import {angleAngleProof, triangleSectionProof} from '../../../types/triangle-similarity-proofs.ts';
import {PlaneAngleTheoremRelationsGeneratorSchema, type PlaneAngleTheoremRelationsGeneratorConfig} from './spec.ts';

const id = 'plane-angle-theorem-relations';
const draw = (count: number) => Math.floor(random() * count);
const supported = ['angle-sum', 'exterior-angle', 'parallel-transversal', 'aa', 'aa-transformation', 'parallel-section', 'proportional-section',
    'parallel-converse', 'perpendicular-lines'] as const;

export class PlaneAngleTheoremRelationsGenerator implements ProblemGenerator<PlaneAngleTheoremProblem, PlaneAngleTheoremRelationsGeneratorConfig> {
    readonly type: AbstractProblem['type'] = 'shape';
    readonly schema = PlaneAngleTheoremRelationsGeneratorSchema;

    generate(config: PlaneAngleTheoremRelationsGeneratorConfig): ProblemStub<PlaneAngleTheoremProblem> {
        validateConfigFields(id, config, ['theorem']);
        if (!config.theorem || !supported.includes(config.theorem)) throw new GeneratorValidationError(id, 'Unsupported theorem.');
        if (config.theorem === 'parallel-converse' || config.theorem === 'perpendicular-lines') {
            const pairs = ['corresponding', 'alternate', 'same-side'] as const;
            const linePosition: PlaneLinePositionProof = config.theorem === 'parallel-converse'
                ? {kind: 'parallel', pair: pairs[draw(pairs.length)]!, acute: ([30, 45, 60] as const)[draw(3)]!,
                    height: draw(2) ? 2 : 3, lean: draw(2) ? 1 : -1}
                : {kind: 'perpendicular', tilt: ([-30, -15, 15, 30] as const)[draw(4)]!};
            return {data: {kind: id, theorem: linePosition.kind === 'parallel' ? 'parallel-transversal' : 'perpendicular-lines',
                triangle: linePositionWitness(linePosition), dilation: 1,
                transversalAngles: linePosition.kind === 'parallel' ? linePosition.pair : 'corresponding', linePosition}};
        }
        const triangle = [[0, 0], [8, 0], [2 + draw(3), 4 + draw(3)]] as const;
        const cases = ['corresponding', 'alternate', 'same-side'] as const;
        const dilation = random() < 0.5 ? 2 : 1.5, transversalAngles = cases[draw(cases.length)]!;
        if (config.theorem === 'aa-transformation') {
            const scale = draw(2) ? dilation : 1 / dilation;
            return {data: {kind: id, theorem: 'aa', triangle, dilation: scale, transversalAngles,
                similarityProof: angleAngleProof(triangle, scale, draw(2) ? 1 : -1)}};
        }
        if (config.theorem === 'parallel-section' || config.theorem === 'proportional-section') {
            const fraction = ([[1, 2], [1, 3], [2, 3]] as const)[draw(3)]!;
            return {data: {kind: id, theorem: config.theorem, triangle, dilation: fraction[0] / fraction[1], transversalAngles,
                similarityProof: triangleSectionProof(config.theorem, triangle, fraction)}};
        }
        return {data: {kind: id, theorem: config.theorem, triangle, dilation, transversalAngles}};
    }
}
