import {Ability, Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {AlgebraCovariationGeneratorSchema as affineSchema, spec as affine} from '../../../../generators/algebra/algebra-covariation/spec.ts';
import {QuadraticRationalContextsGeneratorSchema as nonlinearSchema, spec as nonlinear} from '../../../../generators/algebra/quadratic-rational-contexts/spec.ts';
import {planModelCompatibility} from '../../../../lib/model-compatibility.ts';
import {getViewToProblemTypeMap, isProblemTypeCompatible} from '../../../../lib/type-parser.ts';
import {spec, ContextFunctionCalculationStepsViewSchema as schema} from './spec.ts';

const view = {viewId: spec.viewId, generalLabels: spec.generalLabels, spec, schema};
const producers = [
    {generatorId: affine.generatorId, generalLabels: affine.generalLabels, spec: affine, schema: affineSchema},
    {generatorId: nonlinear.generatorId, generalLabels: nonlinear.generalLabels, spec: nonlinear, schema: nonlinearSchema}
];
const labels = [Area.NumericFunction, Scope.VerbalAlgebraicRepresentation, Ability.ProcedureDerivation];

it('admits both mathematical producers for the exact F-BF steps target and keeps the task requirements separate', () => {
    for (const producer of producers) {
        expect(planModelCompatibility({id: 'F-BF.A.1a-derive-calculation-steps', labels}, producer, view).supported).toBe(true);
        for (const required of labels) expect(planModelCompatibility({id: 'incomplete', labels: labels.filter(label => label !== required)}, producer, view).supported).toBe(false);
        expect(planModelCompatibility({id: 'write-the-equation', labels: [Area.Equation, Area.NumericFunction, Area.AlgebraicModeling, Area.IndependentVariable,
            Area.DependentVariable, Area.QuadraticExpressionDependence, Ability.TextualReception, Ability.Formalization]}, producer, view).supported).toBe(false);
    }
});

it('uses a named union for just the established affine and O15 payloads', () => {
    const type = getViewToProblemTypeMap()[spec.viewId];
    expect(isProblemTypeCompatible('AlgebraCovariationProblem', type)).toBe(true);
    expect(isProblemTypeCompatible('QuadraticRationalContextProblem', type)).toBe(true);
    expect(isProblemTypeCompatible('DirectProportionCovariationProblem', type)).toBe(false);
    expect(isProblemTypeCompatible('SignedAffineQuantityProblem', type)).toBe(false);
});
