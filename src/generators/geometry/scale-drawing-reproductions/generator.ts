import type {ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {ScaleDrawingReproductionProblem} from '../../../types/problems.ts';
import {drawScaleDrawing} from '../scale-drawing-draw.ts';
import {ScaleDrawingReproductionsGeneratorSchema, type ScaleDrawingReproductionsGeneratorConfig} from './spec.ts';

export class ScaleDrawingReproductionsGenerator implements ProblemGenerator<ScaleDrawingReproductionProblem, ScaleDrawingReproductionsGeneratorConfig> {
    type = 'shape' as const;
    schema = ScaleDrawingReproductionsGeneratorSchema;

    generate(): ProblemStub<ScaleDrawingReproductionProblem> {
        return {data: drawScaleDrawing('reproduce')};
    }
}
