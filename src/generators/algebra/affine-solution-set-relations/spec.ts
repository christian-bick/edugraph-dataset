import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const cases = [
    [[Area.EquationSolving, Area.Coefficient, Area.Parameter], 'parameterized'],
    [[Area.InequalitySolving], 'inequality']
] as const;
const labelSets = cases.map(([labels]) => labels);
const claims = [...new Set(labelSets.flat())];
export const spec: GeneratorSpec = {
    generatorId: 'affine-solution-set-relations',
    generalLabels: [Area.AffineExpressionDependence, Scope.SingleVariable],
    compatibility: [{
        id: 'preserve-linear-solution-set-problem',
        dependencies: claims.flatMap(label => [
            {scope: 'target' as const, label}, {scope: 'generator' as const, label}
        ]),
        predicate: context => claims.every(label => context.exact('target', label) === context.exact('generator', label))
    }]
};
export const AffineSolutionSetRelationsGeneratorSchema = {
    profile: [claims, selectExactLabelSetMap(cases), labelSets]
} as const;
export type AffineSolutionSetRelationsGeneratorConfig = ConfigFromSchema<typeof AffineSolutionSetRelationsGeneratorSchema>;
