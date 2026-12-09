import {Ability, Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {planModelCompatibility} from '../../../lib/model-compatibility.ts';
import {extractConfig} from '../../../lib/utils.ts';
import {spec as calculation} from '../../../visuals/views/operations/rational-expression-calculation/spec.ts';
import {spec as closure} from '../../../visuals/views/operations/rational-expression-closure-explanation/spec.ts';
import {spec, RationalExpressionOperationsGeneratorSchema as schema} from './spec.ts';

const producer = {generatorId: spec.generatorId, generalLabels: spec.generalLabels, spec, schema};
const profiles = [
    {labels: [Area.Denominator, Area.AlgebraicExpressionAddition, Ability.ProcedureExecution], relation: 'sum', view: calculation},
    {labels: [Area.Denominator, Area.AlgebraicExpressionSubtraction, Ability.ProcedureExecution], relation: 'difference', view: calculation},
    {labels: [Area.Denominator, Area.AlgebraicExpressionMultiplication, Ability.ProcedureExecution], relation: 'product', view: calculation},
    {labels: [Area.Denominator, Area.AlgebraicExpressionDivision, Ability.ProcedureExecution], relation: 'quotient', view: calculation},
    {labels: [Area.OperationClosure, Scope.RationalNumbers, Ability.ConceptGeneralization], relation: 'closure', view: closure}
];
it.each(profiles)('routes $relation with the mathematical operation in the generator and the action in its leaf', ({labels, relation, view}) => {
    const target = {id: 'rational-operation', labels: [Area.RationalExpressionDependence, ...labels]};
    expect(extractConfig(schema, target.labels).config.relation).toBe(relation);
    const supported = [closure, calculation].filter(v => planModelCompatibility(target, producer,
        {viewId: v.viewId, generalLabels: v.generalLabels, schema: {}, spec: v}).supported);
    expect(supported).toEqual([view]);
});
