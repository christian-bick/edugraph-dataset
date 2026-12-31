import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import {buildMixedPlaneFigure, type MixedPlaneFigureProblem} from '../../../types/mixed-plane-figure.ts';
import {type MixedPlaneFiguresGeneratorConfig, MixedPlaneFiguresGeneratorSchema} from './spec.ts';

const roofs = [[6, 4], [8, 3], [12, 8], [16, 6]] as const;

export class MixedPlaneFiguresGenerator implements ProblemGenerator<MixedPlaneFigureProblem, MixedPlaneFiguresGeneratorConfig> {
    type = 'shape' as const;
    schema = MixedPlaneFiguresGeneratorSchema;

    generate(config: MixedPlaneFiguresGeneratorConfig): ProblemStub<MixedPlaneFigureProblem> {
        validateConfigFields('mixed-plane-figures', config, ['figure']);
        const {figure} = config;
        if (figure !== 'step' && figure !== 'roof' && figure !== 'cap' && figure !== 'roof-and-cap') {
            throw new GeneratorValidationError('mixed-plane-figures', 'Expected a stepped outline, triangular roof or semicircular cap.');
        }
        const [width, rise] = roofs[Math.floor(random() * roofs.length)]!;
        const height = 6 + 2 * Math.floor(random() * 4);
        const extensionWidth = 3 + Math.floor(random() * 4);
        return {data: buildMixedPlaneFigure(figure, width, height, rise, extensionWidth)};
    }
}
