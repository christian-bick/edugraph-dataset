import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import type {ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {ScaleDrawingCalculationProblem} from '../../../types/problems.ts';
import {drawScaleDrawing} from '../scale-drawing-draw.ts';
import {ScaleDrawingFiguresGeneratorSchema, type ScaleDrawingFiguresGeneratorConfig} from './spec.ts';

const generatorId = 'scale-drawing-figures';

export class ScaleDrawingFiguresGenerator implements ProblemGenerator<ScaleDrawingCalculationProblem, ScaleDrawingFiguresGeneratorConfig> {
    type = 'shape' as const;
    schema = ScaleDrawingFiguresGeneratorSchema;

    generate(config: ScaleDrawingFiguresGeneratorConfig): ProblemStub<ScaleDrawingCalculationProblem> {
        validateConfigFields(generatorId, config, ['profile']);
        const {profile} = config;
        if (profile !== 'length' && profile !== 'area') {
            throw new GeneratorValidationError(generatorId, 'Choose a length or area calculation.');
        }
        return {data: drawScaleDrawing(profile)};
    }
}
