import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {CompositePolygonMeasuresProblem} from '../../../types/problems.ts';
import {buildCompositePolygonMeasures, compositeContexts, compositeFrames, compositeScales} from './domain.ts';
import {CompositePolygonMeasuresGeneratorSchema, type CompositePolygonMeasuresGeneratorConfig} from './spec.ts';

const draw = <Value>(values: readonly Value[]): Value => values[Math.floor(random() * values.length)]!;

export class CompositePolygonMeasuresGenerator implements ProblemGenerator<CompositePolygonMeasuresProblem, CompositePolygonMeasuresGeneratorConfig> {
    type: AbstractProblem['type'] = 'shape';
    schema = CompositePolygonMeasuresGeneratorSchema;

    generate(): ProblemStub<CompositePolygonMeasuresProblem> {
        return {data: buildCompositePolygonMeasures(draw(compositeFrames), draw(compositeScales), draw(compositeContexts))};
    }
}
