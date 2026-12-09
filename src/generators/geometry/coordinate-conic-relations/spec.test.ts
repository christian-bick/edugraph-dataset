import {Ability, Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {planModelCompatibility} from '../../../lib/model-compatibility.ts';
import {extractConfig, findSchemaFallbackContractIssues} from '../../../lib/utils.ts';
import {CircleEquationParameterRecoveryViewSchema as recoverySchema, spec as recovery} from '../../../visuals/views/geometry/circle-equation-parameter-recovery/spec.ts';
import {ConicEquationDerivationViewSchema as deriveSchema, spec as derive} from '../../../visuals/views/geometry/conic-equation-derivation/spec.ts';
import {CoordinateConicRelationsGeneratorSchema as schema, spec} from './spec.ts';
const generator = {generatorId:spec.generatorId,generalLabels:spec.generalLabels,schema,spec};
const views = [{viewId:recovery.viewId,generalLabels:recovery.generalLabels,schema:recoverySchema,spec:recovery},
    {viewId:derive.viewId,generalLabels:derive.generalLabels,schema:deriveSchema,spec:derive}];
it.each([
    {relation:'circle-distance', labels:[Area.Circle,Area.CoordinateDistance,Area.PythagoreanTheorem]},
    {relation:'completed-circle', labels:[Area.Circle,Area.CompletingSquare]},
    {relation:'parabola', labels:[Area.Parabola,Area.ConicFocus,Area.ConicDirectrix]},
    {relation:'ellipse', labels:[Area.Ellipse,Area.ConicFocus,Area.CoordinateDistance]},
    {relation:'hyperbola', labels:[Area.Hyperbola,Area.ConicFocus,Area.CoordinateDistance]}
])('resolves $relation only for the requested locus and action', ({relation,labels}) => {
    const read = relation === 'completed-circle';
    const target = {id:relation,labels:[Area.Equation,Scope.CartesianCoordinateSystem,...labels,
        ...(read ? [Ability.ProcedureExecution] : [Scope.TwoVariables,Ability.ProcedureDerivation])]};
    expect(findSchemaFallbackContractIssues(schema)).toEqual([]);
    expect(extractConfig(schema,target.labels).config.relation).toBe(relation);
    expect(views.filter(v => planModelCompatibility(target,generator,v).supported).map(v => v.viewId)).toEqual([read ? recovery.viewId : derive.viewId]);
});
it('keeps graph interpretation and mixed-system solving separate from deriving a locus', () => {
    for (const labels of [[Area.Equation,Area.SolutionSet,Scope.CartesianCoordinateSystem,Ability.Interpretation],
        [Area.SystemOfEquations,Area.SystemSolving,Area.AffineExpressionDependence,Area.QuadraticExpressionDependence,Scope.TwoVariables,Ability.ProcedureExecution]]) {
        expect(views.some(v => planModelCompatibility({id:'other',labels},generator,v).supported)).toBe(false);
    }
});
