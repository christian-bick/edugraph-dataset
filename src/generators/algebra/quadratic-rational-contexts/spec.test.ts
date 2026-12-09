import {Ability, Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {planModelCompatibility} from '../../../lib/model-compatibility.ts';
import {getViewToProblemTypeMap, isProblemTypeCompatible} from '../../../lib/type-parser.ts';
import {extractConfig} from '../../../lib/utils.ts';
import {spec as view, ContextualQuantityEquationViewSchema as viewSchema} from '../../../visuals/views/operations/contextual-quantity-equation/spec.ts';
import {spec, QuadraticRationalContextsGeneratorSchema as schema} from './spec.ts';

const g = {generatorId: spec.generatorId, generalLabels: spec.generalLabels, spec, schema};
const v = {viewId: view.viewId, generalLabels: view.generalLabels, spec: view, schema: viewSchema};
const equationTask = [Area.AlgebraicModeling, Area.Equation, Area.NumericFunction, Area.IndependentVariable, Area.DependentVariable,
    Ability.TextualReception, Ability.Formalization];

it.each([[Area.QuadraticExpressionDependence, 'quadratic'], [Area.RationalExpressionDependence, 'rational']] as const)(
    'admits the exactly requested nonlinear rule %s', (label, family) => {
        const labels = [...equationTask, label];
        expect(extractConfig(schema, labels).config).toMatchObject({family, roles: 'model'});
        const plan = planModelCompatibility({id: family, labels}, g, v);
        expect(plan.supported, JSON.stringify(plan)).toBe(true);
    });

it('excludes unspecified, affine and proportional equation targets from the nonlinear equation view', () => {
    for (const extra of [[], [Area.AffineExpressionDependence], [Area.DirectProportionalDependence, Area.ProportionExpression, Scope.SymbolicAlgebraicRepresentation]]) {
        expect(planModelCompatibility({id: 'legacy', labels: [...equationTask, ...extra]}, g, v).supported).toBe(false);
    }
});

it('separates the producer types for legacy equations, nonlinear equations and calculation steps', () => {
    const types = getViewToProblemTypeMap();
    const producers = ['AlgebraCovariationProblem', 'DirectProportionCovariationProblem', 'QuadraticRationalContextProblem', 'GrowthModelProblem'];
    const admitted = (viewId: string) => producers.filter(producer => isProblemTypeCompatible(producer, types[viewId]));
    expect(admitted('algebra-dependent-equation-model')).toEqual(['AlgebraCovariationProblem', 'DirectProportionCovariationProblem']);
    expect(admitted(view.viewId)).toEqual(['QuadraticRationalContextProblem', 'GrowthModelProblem']);
    expect(admitted('context-function-calculation-steps')).toEqual(['AlgebraCovariationProblem', 'QuadraticRationalContextProblem']);
});

it('requires a target to request the selected nonlinear family on a two-variable graph', () => {
    // Supply the affine/line capabilities to the synthetic graph view to exercise the producer boundary alone.
    const generalLabels = [Area.AffineExpressionDependence, Area.LineGraphing, Ability.VisualArticulation];
    const graph = {viewId: 'graph-probe', generalLabels, schema: {}, spec: {viewId: 'graph-probe', generalLabels}};
    const common = [Area.Equation, Scope.TwoVariables, Ability.VisualArticulation];
    expect(planModelCompatibility({id: 'quadratic', labels: [...common, Area.QuadraticExpressionDependence]}, g, graph).supported).toBe(true);
    expect(planModelCompatibility({id: 'affine', labels: [...common, Area.AffineExpressionDependence, Area.LineGraphing]}, g, graph).supported).toBe(false);
});

it('selects the two-variable locus evidence and coarse function-dependency evidence separately', () => {
    expect(extractConfig(schema, [Area.QuadraticExpressionDependence, Area.Equation, Scope.TwoVariables]).config.roles).toBe('locus');
    expect(extractConfig(schema, [Area.RationalExpressionDependence, Area.NumericFunction]).config.roles).toBe('dependency');
});
