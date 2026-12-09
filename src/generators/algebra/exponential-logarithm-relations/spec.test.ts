import {Ability, Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {planModelCompatibility} from '../../../lib/model-compatibility.ts';
import {extractConfig} from '../../../lib/utils.ts';
import {spec as calculator} from '../../../visuals/views/operations/calculator-expression-evaluation/spec.ts';
import {spec as explain} from '../../../visuals/views/operations/explain-exponential-log-inverse/spec.ts';
import {spec as exact} from '../../../visuals/views/operations/exponential-model-exact-solution/spec.ts';
import {spec as solve} from '../../../visuals/views/operations/solve-exponential-log-inverse/spec.ts';
import {ExponentialLogarithmRelationsGeneratorSchema as schema, spec} from './spec.ts';

const g = {generatorId: spec.generatorId, generalLabels: spec.generalLabels, schema, spec};
it.each([
    {claims: [Area.Exponentiation, Area.FunctionInversion, Scope.SymbolicAlgebraicRepresentation, Ability.Interpretation], relation: 'equivalence', expected: explain},
    {claims: [Area.Exponentiation, Area.EquationSolving, Scope.SymbolicAlgebraicRepresentation, Ability.ProcedureExecution], relation: 'inverse-equation', expected: solve},
    {claims: [Area.ExponentialExpressionDependence, Area.EquationSolving, Scope.SymbolicAlgebraicRepresentation, Ability.ProcedureExecution], relation: 'model-equation', expected: exact},
    {claims: [Area.ExponentialExpressionDependence, Area.NumericApproximation, Scope.NumericalCalculator, Ability.ProcedureExecution], relation: 'model-estimate', expected: calculator}
])('routes $relation to its exact interpretation, solve or calculator action', ({claims, relation, expected}) => {
    const target = {id: relation, labels: [Area.Logarithm,...claims]};
    expect(extractConfig(schema,target.labels).config.relation).toBe(relation);
    expect([calculator,explain,exact,solve].filter(v => planModelCompatibility(target,g,
        {viewId: v.viewId, generalLabels: v.generalLabels, schema: {}, spec: v}).supported)).toEqual([expected]);
});
