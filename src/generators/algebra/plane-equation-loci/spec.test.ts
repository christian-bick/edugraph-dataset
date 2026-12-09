import {Ability, Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {planModelCompatibility} from '../../../lib/model-compatibility.ts';
import {EquationGraphSolutionSetViewSchema as viewSchema, spec as viewSpec} from '../../../visuals/views/operations/equation-graph-solution-set/spec.ts';
import {PlaneEquationLociGeneratorSchema as schema, spec} from './spec.ts';
const g = {generatorId:spec.generatorId,generalLabels:spec.generalLabels,schema,spec};
const v = {viewId:viewSpec.viewId,generalLabels:viewSpec.generalLabels,schema:viewSchema,spec:viewSpec};
it('interprets the complete locus without claiming a function or solving a system', () => {
    const labels = [Scope.TwoVariables,Area.Equation,Area.SolutionSet,Area.RelationSatisfaction,Area.OrderedCoordinatePair,Scope.CartesianCoordinateSystem,
        Scope.GraphicalAlgebraicRepresentation,Ability.Interpretation,Ability.VisualReception];
    expect(planModelCompatibility({id:'locus',labels},g,v).supported).toBe(true);
    expect(planModelCompatibility({id:'function',labels:[...labels,Area.NumericFunction]},g,v).supported).toBe(false);
    expect(planModelCompatibility({id:'mixed',labels:[...labels,Area.SystemSolving]},g,v).supported).toBe(false);
});
