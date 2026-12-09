import {Ability, Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {planModelCompatibility} from '../../../lib/model-compatibility.ts';
import {MixedSystemAlgebraicSolveViewSchema as algebraSchema, spec as algebra} from '../../../visuals/views/operations/mixed-system-algebraic-solve/spec.ts';
import {MixedSystemGraphicalSolveViewSchema as graphSchema, spec as graph} from '../../../visuals/views/operations/mixed-system-graphical-solve/spec.ts';
import {MixedLinearQuadraticSystemsGeneratorSchema as schema, spec} from './spec.ts';
const generator = {generatorId:spec.generatorId,generalLabels:spec.generalLabels,schema,spec};
const views = [{viewId:algebra.viewId,generalLabels:algebra.generalLabels,schema:algebraSchema,spec:algebra},
    {viewId:graph.viewId,generalLabels:graph.generalLabels,schema:graphSchema,spec:graph}];
it.each([{id:algebra.viewId, extra:[Scope.SymbolicAlgebraicRepresentation,Ability.ProcedureExecution]},
    {id:graph.viewId, extra:[Area.IntersectionRelation,Scope.CartesianCoordinateSystem,Scope.GraphicalAlgebraicRepresentation,Ability.VisualArticulation]}])(
        'preserves the distinct method for $id', ({id,extra}) => {
            const target = {id,labels:[Area.SystemOfEquations,Area.SystemSolving,Area.AffineExpressionDependence,Area.QuadraticExpressionDependence,Scope.TwoVariables,...extra]};
            expect(views.filter(v => planModelCompatibility(target,generator,v).supported).map(v => v.viewId)).toEqual([id]);
        });
