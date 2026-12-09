import {Area} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const arithmetic = Area.ArithmeticSequence;
const geometric = Area.GeometricSequence;
const affine = Area.AffineExpressionDependence;
const recursive = Area.RecursiveSequence;
const expression = Area.AlgebraicExpression;
const model = Area.AlgebraicModeling;
const numeric = [Area.NumericFunction, Area.FunctionDomain] as const;
const variants = [
    [[...numeric, Area.Sequence], 'either'],
    [[...numeric, recursive], 'either-recursive'],
    [[model, recursive], 'either-recursive'],
    [[arithmetic], 'arithmetic'],
    [[arithmetic, recursive], 'arithmetic-recursive'],
    [[arithmetic, expression, affine], 'affine'],
    [[arithmetic, expression, recursive, affine], 'affine'],
    [[arithmetic, expression, recursive], 'arithmetic'],
    [[arithmetic, model], 'arithmetic'],
    [[geometric], 'geometric-changing'],
    [[geometric, recursive], 'geometric-recursive'],
    [[geometric, expression], 'geometric'],
    [[geometric, expression, recursive], 'geometric'],
    [[geometric, model], 'geometric'],
    [[Area.FiniteGeometricSum], 'sum']
] as const;
const labels = variants.map(([variant]) => variant);

const exactClaims = [arithmetic, geometric, affine, recursive, expression, model, Area.FiniteGeometricSum];
export const spec: GeneratorSpec = {
    generatorId: 'indexed-sequences',
    generalLabels: [],
    compatibility: [{
        id: 'preserve-sequence-task-and-family',
        dependencies: exactClaims.flatMap(label => [
            {scope: 'target' as const, label}, {scope: 'generator' as const, label}
        ]),
        predicate: context => exactClaims.every(label => context.exact('target', label) === context.exact('generator', label))
    }]
};
export const IndexedSequencesGeneratorSchema = {
    profile: [[...new Set(labels.flat())], selectExactLabelSetMap(variants), labels]
} as const;
export type IndexedSequencesGeneratorConfig = ConfigFromSchema<typeof IndexedSequencesGeneratorSchema>;
