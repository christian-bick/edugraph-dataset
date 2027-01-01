import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const ratios = [[Area.Sine, 'sine'], [Area.Cosine, 'cosine'], [Area.Tangent, 'tangent']] as const;
const triangle = Area.RightTriangle;
const complement = Area.ComplementaryAngleIdentities;
const variants = [
    ...ratios.flatMap(([label, ratio]) => [
        [[triangle, label, Area.AcuteAngle], {ratio, family: 'generic'}],
        [[triangle, label, Area.AATriangleSimilarity], {ratio, family: 'generic'}],
        [[triangle, label, Area.PythagoreanTheorem], {ratio, family: 'generic'}],
        [[triangle, label, Scope.RadianScale], {ratio, family: 'special'}],
        [[triangle, label, Area.LengthCalculation], {ratio, family: 'measure-length'}],
        [[triangle, label, Area.AngleCalculation], {ratio, family: 'measure-angle'}]
    ] as const),
    [[triangle, complement], {ratio: 'sine', family: 'cofunction'}],
    [[complement], {ratio: 'sine', family: 'acute-measure'}],
    [[triangle, Area.Sine, Area.Cosine, Area.Tangent], {ratio: 'tangent', family: 'identity-proof'}]
] as const;
const labels = variants.map(([variant]) => variant);
const claims = [...new Set(labels.flat())];

export const spec: GeneratorSpec = {
    generatorId: 'right-triangle-ratio-relations',
    generalLabels: [],
    compatibility: [{
        id: 'preserve-right-triangle-evidence',
        dependencies: claims.flatMap(label => [
            {scope: 'target' as const, label}, {scope: 'generator' as const, label}
        ]),
        predicate: context => claims.every(label => context.exact('target', label) === context.exact('generator', label))
    }]
};
export const RightTriangleRatioRelationsGeneratorSchema = {
    profile: [claims, selectExactLabelSetMap(variants), labels]
} as const;
export type RightTriangleRatioRelationsGeneratorConfig = ConfigFromSchema<typeof RightTriangleRatioRelationsGeneratorSchema>;
