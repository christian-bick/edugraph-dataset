import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import {withLabelChoices, type ConfigFromSchema} from '../../../types/schema.ts';
import {generatorLabelRule} from '../../compatibility-rules.ts';

const profiles = [
    [[Area.Equation, Area.SolutionSet], 'construct'],
    [[Area.EquationSolving, Area.SolutionSet, Area.ConstraintTransformationLogic], 'classify'],
    [[Area.EquationSolving, Scope.RationalNumbers], 'solve'],
    [[Area.EquationSolving, Area.ConstraintTransformationLogic], 'reason']
] as const;
const profileLabels = [...new Set(profiles.flatMap(([labels]) => [...labels]))];
const shapes = [
    [[], 'unrestricted'], [[Scope.ExpressionOnOneSide], 'one'], [[Scope.ExpressionOnBothSides], 'both']
] as const;
const shapeLabels = [Scope.ExpressionOnOneSide, Scope.ExpressionOnBothSides];
const resolveShape = withLabelChoices(selectExactLabelSetMap(shapes), {
    kind: 'alternatives',
    alternatives: shapes.map(([labels]) => labels),
    restrictions: [{whenNone: shapeLabels, alternatives: [[]]}]
});
const rewrites = [
    [[], 'none'],
    [[Area.DistributingLinearCombinations], 'distribute'],
    [[Area.CollectingLinearTerms], 'collect'],
    [[Area.DistributingLinearCombinations, Area.CollectingLinearTerms], 'both']
] as const;
const rewriteLabels = [Area.DistributingLinearCombinations, Area.CollectingLinearTerms];
const resolveRewrite = withLabelChoices(selectExactLabelSetMap(rewrites), {
    kind: 'alternatives',
    alternatives: rewrites.map(([labels]) => labels),
    restrictions: [{whenNone: rewriteLabels, alternatives: [[]]}]
});

export const spec: GeneratorSpec = {
    generatorId: 'single-variable-affine-equations',
    generalLabels: [Area.AffineExpressionDependence, Scope.SingleVariable],
    compatibility: [generatorLabelRule('affine-equation-rewrite-profiles', [...profileLabels, ...shapeLabels, ...rewriteLabels],
        has => {
            if (has(Scope.RationalNumbers)) return shapeLabels.some(has);
            if (has(Area.EquationSolving) && has(Area.ConstraintTransformationLogic) && !has(Area.SolutionSet)) {
                return !shapeLabels.some(has) && !rewriteLabels.some(has);
            }
            return rewriteLabels.every(label => !has(label)) && (has(Area.Equation) || shapeLabels.some(has));
        })]
};
export const SingleVariableAffineEquationsGeneratorSchema = {
    profile: [profileLabels, selectExactLabelSetMap(profiles), profiles.map(([labels]) => labels)],
    shape: [shapeLabels, resolveShape, shapes.map(([labels]) => labels)],
    rewrite: [rewriteLabels, resolveRewrite, rewrites.map(([labels]) => labels)]
} as const;
export type SingleVariableAffineEquationsGeneratorConfig = ConfigFromSchema<typeof SingleVariableAffineEquationsGeneratorSchema>;
