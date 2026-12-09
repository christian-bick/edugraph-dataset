import {Ability, Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {planModelCompatibility} from '../../../lib/model-compatibility.ts';
import {extractConfig} from '../../../lib/utils.ts';
import {InverseSystemSolveViewSchema as solveSchema, spec as solve} from '../../../visuals/views/operations/inverse-system-solve/spec.ts';
import {LinearSystemMatrixFormViewSchema as encodeSchema, spec as encode} from '../../../visuals/views/operations/linear-system-matrix-form/spec.ts';
import {MatrixLinearSystemsGeneratorSchema as schema, spec} from './spec.ts';

const generator = {generatorId: spec.generatorId, generalLabels: spec.generalLabels, schema, spec};
const views = [{viewId: solve.viewId, generalLabels: solve.generalLabels, schema: solveSchema, spec: solve},
    {viewId: encode.viewId, generalLabels: encode.generalLabels, schema: encodeSchema, spec: encode}];
const solveLabels = [Scope.MultipleVariables, Area.MatrixInverse, Area.MatrixSystemRepresentation, Area.SystemSolving,
    Area.LinearSystemSolutionSet, Area.MatrixNotation, Ability.ProcedureExecution];
it.each([
    {labels: [Scope.MultipleVariables, Area.SystemOfEquations, Area.MatrixSystemRepresentation, Area.MatrixNotation,
        Scope.SymbolicAlgebraicRepresentation, Ability.Formalization], view: encode.viewId, relation: 'representation'},
    {labels: solveLabels, view: solve.viewId, relation: 'inverse-system'},
    {labels: [...solveLabels,Scope.DigitalAlgebraTool], view: solve.viewId, relation: 'inverse-system'}
])('selects $view and the $relation generator profile', ({labels, view, relation}) => {
    expect(views.filter(v => planModelCompatibility({id:view,labels},generator,v).supported).map(v => v.viewId)).toEqual([view]);
    expect(extractConfig(schema,labels).config.relation).toBe(relation);
    if (view === solve.viewId) expect(extractConfig(solveSchema,labels).config.tool).toBe(labels.includes(Scope.DigitalAlgebraTool));
});
it('excludes the independent exercise that only finds the inverse', () => {
    const labels = [Area.MatrixInverse, Area.MatrixNotation, Ability.ProcedureExecution];
    expect(views.some(v => planModelCompatibility({id:'inverse',labels},generator,v).supported)).toBe(false);
});
