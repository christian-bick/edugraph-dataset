import {Ability, Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {planModelCompatibility} from '../../../lib/model-compatibility.ts';
import {extractConfig} from '../../../lib/utils.ts';
import {spec as explanation, PolynomialRemainderFactorExplanationViewSchema} from '../../../visuals/views/operations/polynomial-remainder-factor-explanation/spec.ts';
import {spec as evaluation, PolynomialRemainderEvaluationViewSchema} from '../../../visuals/views/operations/polynomial-remainder-evaluation/spec.ts';
import {spec as test, PolynomialFactorTestViewSchema} from '../../../visuals/views/operations/polynomial-factor-test/spec.ts';
import {spec as rewrite, PolynomialDivisionRewriteViewSchema} from '../../../visuals/views/operations/polynomial-division-rewrite/spec.ts';
import {spec, PolynomialDivisionRelationsGeneratorSchema as schema} from './spec.ts';

const producer = {generatorId: spec.generatorId, generalLabels: spec.generalLabels, spec, schema};
const leaves = [[explanation, PolynomialRemainderFactorExplanationViewSchema], [evaluation, PolynomialRemainderEvaluationViewSchema],
    [test, PolynomialFactorTestViewSchema], [rewrite, PolynomialDivisionRewriteViewSchema]] as const;
const cases = [
    {labels: [Area.PolynomialRemainderTheorem, Area.PolynomialFactorTheorem, Ability.Interpretation], leaf: explanation, profile: 'linear-identity'},
    {labels: [Area.PolynomialRemainderTheorem, Area.NumericSubstitution, Ability.ProcedureExecution], leaf: evaluation, profile: 'linear-evaluation'},
    {labels: [Area.PolynomialFactorTheorem, Ability.LogicalInference], leaf: test, profile: 'linear-divisibility'},
    ...[[], [Scope.DigitalAlgebraTool]].map(tool => ({labels: [Area.PolynomialDivision, Area.RationalExpressionDependence, Ability.ProcedureExecution, ...tool],
        leaf: rewrite, profile: 'rational-decomposition'}))
];

it.each(cases)('routes only the requested $profile leaf and tool condition', ({labels, leaf, profile}) => {
    const target = {id: 'division-target', labels: [Scope.SingleVariable, ...labels]};
    const supported = leaves.filter(([view, schema]) => planModelCompatibility(target, producer,
        {viewId: view.viewId, spec: view, generalLabels: view.generalLabels, schema}).supported);
    expect(supported.map(([view]) => view.viewId)).toEqual([leaf.viewId]);
    expect(extractConfig(schema, target.labels).config.relation).toBe(profile);
    if (leaf === rewrite) expect(extractConfig(PolynomialDivisionRewriteViewSchema, target.labels).config.digital)
        .toBe(labels.some(label => label === Scope.DigitalAlgebraTool));
});
