import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const recovery = [Area.PythagoreanTrigonometricIdentity, Area.Quadrants, Area.Sine, Area.Cosine] as const;
const profiles = [
    [[Area.PythagoreanTrigonometricIdentity, Area.PythagoreanTheorem, Area.Circle, Scope.CartesianCoordinateSystem], 'pythagorean-proof'],
    [recovery, 'recover'],
    [[...recovery, Area.Tangent], 'recover-with-tangent'],
    [[Area.TrigonometricAngleAdditionIdentities, Area.Sine], 'sine'],
    [[Area.TrigonometricAngleAdditionIdentities, Area.Cosine], 'cosine'],
    [[Area.TrigonometricAngleAdditionIdentities, Area.Tangent], 'tangent']
] as const;
const labelSets = profiles.map(([labels]) => labels);
const claims = [...new Set(labelSets.flat())];
export const spec: GeneratorSpec = {
    generatorId: 'trigonometric-identity-relations',
    generalLabels: [],
    compatibility: [{
        id: 'preserve-trigonometric-identity',
        dependencies: claims.flatMap(label => [
            {scope: 'target' as const, label}, {scope: 'generator' as const, label}
        ]),
        predicate: context => claims.every(label => context.exact('target', label) === context.exact('generator', label))
    }]
};
export const TrigonometricIdentityRelationsGeneratorSchema = {
    profile: [claims, selectExactLabelSetMap(profiles), labelSets]
} as const;
export type TrigonometricIdentityRelationsGeneratorConfig = ConfigFromSchema<typeof TrigonometricIdentityRelationsGeneratorSchema>;
