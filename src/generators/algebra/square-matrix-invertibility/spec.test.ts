import {Ability, Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {planModelCompatibility} from '../../../lib/model-compatibility.ts';
import {extractConfig} from '../../../lib/utils.ts';
import {MatrixInverseComputationViewSchema as computeSchema, spec as compute} from '../../../visuals/views/operations/matrix-inverse-computation/spec.ts';
import {MatrixInvertibilityInferViewSchema as inferSchema, spec as infer} from '../../../visuals/views/operations/matrix-invertibility-infer/spec.ts';
import {SquareMatrixInvertibilityGeneratorSchema as schema, spec} from './spec.ts';

const g = {generatorId: spec.generatorId, generalLabels: spec.generalLabels, schema, spec};
const views = [{viewId: infer.viewId, generalLabels: infer.generalLabels, schema: inferSchema, spec: infer},
    {viewId: compute.viewId, generalLabels: compute.generalLabels, schema: computeSchema, spec: compute}];
it.each([
    {labels: [Area.MatrixDeterminant, Area.MatrixInverse, Ability.LogicalInference], expected: infer.viewId},
    {labels: [Area.MatrixInverse, Area.MatrixNotation, Ability.ProcedureExecution], expected: compute.viewId},
    {labels: [Area.MatrixInverse, Area.MatrixNotation, Scope.DigitalAlgebraTool, Ability.ProcedureExecution], expected: compute.viewId}
])('routes the requested task to $expected', ({labels, expected}) => {
    expect(views.filter(v => planModelCompatibility({id: expected,labels},g,v).supported).map(v => v.viewId)).toEqual([expected]);
    if (expected === compute.viewId) expect(extractConfig(computeSchema,labels).config.tool).toBe(labels.includes(Scope.DigitalAlgebraTool));
});
it('keeps determining a square matrix inverse separate from solving a system using it', () => {
    const labels = [Scope.MultipleVariables, Area.MatrixInverse, Area.MatrixSystemRepresentation, Area.SystemSolving,
        Area.LinearSystemSolutionSet, Area.MatrixNotation, Ability.ProcedureExecution];
    expect(views.some(v => planModelCompatibility({id: 'system', labels},g,v).supported)).toBe(false);
});
