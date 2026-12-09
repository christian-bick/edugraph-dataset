import {Ability, Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {planModelCompatibility} from '../../../lib/model-compatibility.ts';
import {extractConfig} from '../../../lib/utils.ts';
import {spec as construction} from '../../../visuals/views/operations/extraneous-solution-example/spec.ts';
import {spec as solve} from '../../../visuals/views/operations/restricted-equation-solve/spec.ts';
import {spec, RestrictedDomainEquationsGeneratorSchema as schema} from './spec.ts';

const generator = {generatorId: spec.generatorId, generalLabels: spec.generalLabels, spec, schema};
const rational = [Area.RationalExpressionDependence, Scope.ClearingDenominators];
const radical = [Area.Root, Area.Radicand];
const example = [Scope.ConstructedCaseEvidence, Area.ConstraintTransformationLogic, Area.RelationSatisfaction, Ability.ConceptSpecification, Ability.ProcedureUnderstanding];
const execute = [Area.EquationSolving, Ability.ProcedureExecution];

it.each([
    {labels: [...rational, ...execute], profile: 'rational', view: solve},
    {labels: [...radical, ...execute], profile: 'radical', view: solve},
    {labels: [...radical, ...execute, Scope.SquaringBothSides], profile: 'square', view: solve},
    {labels: [...rational, ...example], profile: 'denominator-example', view: construction},
    {labels: [Area.Radicand, Scope.SquaringBothSides, ...example], profile: 'squaring-example', view: construction}
])('resolves $profile to one learner action', ({labels, profile, view}) => {
    const target = {id: 'restricted-equation', labels: [Scope.SingleVariable, ...labels]};
    expect(extractConfig(schema, target.labels).config.relation).toEqual(profile);
    expect([solve, construction].filter(v => planModelCompatibility(target, generator,
        {viewId: v.viewId, generalLabels: v.generalLabels, schema: {}, spec: v}).supported)).toEqual([view]);
});

it('resolves the rational A-CED profile to an upstream trip with an admissible speed', () => {
    expect(extractConfig(schema, [Scope.SingleVariable, Area.AlgebraicModeling, Area.Equation, Area.EquationSolving, Area.RationalExpressionDependence]).config.relation).toBe('upstream-trip');
});
