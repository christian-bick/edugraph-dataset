import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {getAcceptedGeneratorProblemTypes, getGeneratorProblemType, getViewToProblemTypeMap} from '../../../lib/type-parser.ts';
import {spec} from './spec.ts';

it('owns shape-resizing conservation and feeds only its named drawing contract', () => {
    expect(spec.generalLabels).toEqual([Area.SimilarityRelation, Area.ProportionalScaling, Area.ShapeResizingConservation]);
    expect(getGeneratorProblemType(spec.generatorId)).toBe('ScaleDrawingReproductionProblem');
    const viewType = getViewToProblemTypeMap()['scale-drawing-reproduction']!;
    expect(getAcceptedGeneratorProblemTypes(viewType)).toEqual(['ScaleDrawingReproductionProblem']);
});
