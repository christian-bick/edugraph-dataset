import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {PythagoreanLengthProblem} from '../../../types/problems.ts';
import {PythagoreanLengthRelationsGeneratorSchema, type PythagoreanLengthRelationsGeneratorConfig} from './spec.ts';

const id = 'pythagorean-length-relations';
const draw = (count: number) => Math.floor(random() * count);
const supported = ['plane', 'space', 'coordinate'] as const;

export class PythagoreanLengthRelationsGenerator implements ProblemGenerator<PythagoreanLengthProblem, PythagoreanLengthRelationsGeneratorConfig> {
    readonly type: AbstractProblem['type'] = 'shape';
    readonly schema = PythagoreanLengthRelationsGeneratorSchema;

    generate(config: PythagoreanLengthRelationsGeneratorConfig): ProblemStub<PythagoreanLengthProblem> {
        validateConfigFields(id, config, ['context']);
        if (!config.context || !supported.includes(config.context)) throw new GeneratorValidationError(id, 'Unsupported context.');
        const floor = [[3, 4], [6, 8], [5, 12], [8, 15]] as const;
        const floorEdges = floor[draw(floor.length)]!;
        const firstLeg = config.context === 'space' ? Math.hypot(...floorEdges) : 2 + draw(7);
        const secondLeg = 2 + draw(7);
        const hypotenuseSquared = firstLeg ** 2 + secondLeg ** 2;
        const x = draw(7) - 5, y = draw(7) - 5;
        return {data: {kind: id, context: config.context, floorEdges, firstLeg, secondLeg, hypotenuseSquared,
            hypotenuse: Math.sqrt(hypotenuseSquared), start: [x, y], end: [x + firstLeg, y + secondLeg]}};
    }
}
