import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {InverseBranchProblem, InvertibleFunctionProblem, TrigonometricBranchProblem} from '../../../types/problems.ts';
import {trigBranch, type TrigonometricFamily} from '../../../types/trigonometric-branch-problems.ts';
import {InvertibleFunctionRelationsGeneratorSchema, type InvertibleFunctionRelationsGeneratorConfig as Config} from './spec.ts';

const id = 'invertible-function-relations';
const choose = <T>(items: readonly T[]): T => items[Math.floor(random() * items.length)]!;
const signs = [-1, 1] as const;
const opposite = (side: -1 | 1) => side === 1 ? -1 : 1;
const relationKinds = ['attained-output', 'inverse-expression', 'composition', 'correspondence', 'branch'] as const;

export class InvertibleFunctionRelationsGenerator implements ProblemGenerator<InverseBranchProblem, Config> {
    type: AbstractProblem['type'] = 'arithmetic';
    schema = InvertibleFunctionRelationsGeneratorSchema;

    generate(config: {relation: typeof relationKinds[number]}): ProblemStub<InvertibleFunctionProblem>;
    generate(config: {relation: `${TrigonometricFamily}-branch`}): ProblemStub<TrigonometricBranchProblem>;
    generate(config: Config): ProblemStub<InverseBranchProblem>;
    generate(config: Config): ProblemStub<InverseBranchProblem> {
        validateConfigFields(id, config, ['relation']);
        if (config.relation === 'sine-branch' || config.relation === 'cosine-branch' || config.relation === 'tangent-branch') {
            const family = config.relation === 'sine-branch' ? 'sine' : config.relation === 'cosine-branch' ? 'cosine' : 'tangent';
            const index = Math.floor(random() * (family === 'tangent' ? 3 : 5));
            const periods = choose([-1, 0, 1]);
            // The verification witness is auxiliary to the tangent construction. One choice per
            // exact preimage preserves both valid and invalid proposals without duplicating a branch.
            const candidatePeriods = family === 'tangent' ? index - 1 : choose([-1, 0, 0, 1]);
            return {data: trigBranch(family, periods, index, candidatePeriods)};
        }
        if (!config.relation || !relationKinds.includes(config.relation)) throw new GeneratorValidationError(id, 'Choose a supported inverse relation.');
        const family = choose(['square', 'reciprocal-distance'] as const);
        const closed = family === 'square';
        const h = choose([-3, -2, -1, 0, 1, 2, 3]);
        const k = choose([-4, -2, -1, 0, 1, 2, 4]);
        const side = choose(signs);
        const imageSide = choose(signs);
        const a = imageSide * (closed ? choose([1, 2]) : choose([6, 12]));
        const domain = {edge: h, side, closed};
        const image = {edge: k, side: imageSide, closed};
        const pointAt = (distance: number) => ({
            x: h + side * distance, y: k + (closed ? a * distance ** 2 : a / distance)
        });
        const distances = closed ? [0, 1, 2, 3] : [1, 2, 3, 6];
        const pairs = distances.map(pointAt).sort((first, second) => first.x - second.x);
        const pointDistance = choose(config.relation === 'attained-output' ? [1, 2, 3] : [1, 2]);
        const preimage = pointAt(pointDistance);
        const collision = {left: h - pointDistance, right: h + pointDistance, output: preimage.y};
        const shape = choose(['inverse', 'other-side', 'dilated'] as const);
        const candidateSide = shape === 'other-side' ? opposite(side) : side;
        const multiplier = shape === 'dilated' ? 2 : 1;
        const candidate: InvertibleFunctionProblem['candidate'] = {
            side: candidateSide, multiplier, image: {...domain, side: candidateSide}, inverse: shape === 'inverse',
            inputScale: shape === 'other-side' ? -1 : multiplier,
            outputScale: multiplier === 1 ? 1 : closed ? 4 : 0.5,
            forwardCompositionDomain: candidateSide === side ? 'full-image' : closed ? 'edge-only' : 'empty'
        };
        const start = distances[0]!, end = distances[distances.length - 1]!;
        const curve = Array.from({length: 65}, (_, index) => pointAt(start + (end - start) * index / 64))
            .sort((first, second) => first.x - second.x);
        const monotonicity = (side === imageSide) === closed ? 'increasing' : 'decreasing';
        return {data: {family, h, k, a, domain, image, monotonicity, pairs, preimage, collision, curve, candidate}};
    }
}
export default new InvertibleFunctionRelationsGenerator();
