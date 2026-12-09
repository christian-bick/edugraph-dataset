import {Area} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const common = [Area.CavalieriPrinciple, Area.VolumeCalculation, Area.Equation];
const profiles = [
    [[Area.Cylinder, Area.Prism, Area.Pi], {solid: 'cylinder', style: 'derive'}],
    [[Area.Pyramid, Area.Prism, Area.ShapeDecomposition], {solid: 'pyramid', style: 'derive'}],
    [[Area.Cone, Area.Pyramid, Area.Pi], {solid: 'cone', style: 'derive'}],
    [[Area.Sphere, Area.Pi], {solid: 'sphere', style: 'compare'}],
    [[Area.Prism], {solid: 'prism', style: 'compare'}],
    [[Area.Pyramid], {solid: 'pyramid', style: 'compare'}],
    [[Area.Cylinder], {solid: 'cylinder', style: 'compare'}],
    [[Area.Cone], {solid: 'cone', style: 'compare'}]
] as const;
const labelSets = profiles.map(([labels]) => labels);
const claims = [...new Set(labelSets.flat())];
export const spec: GeneratorSpec = {
    generatorId: 'solid-volume-argument-relations',
    generalLabels: common,
    compatibility: [{
        id: 'preserve-solid-and-argument',
        dependencies: claims.flatMap(label => [
            {scope: 'target' as const, label}, {scope: 'generator' as const, label}
        ]),
        predicate: context => claims.every(label => context.exact('target', label) === context.exact('generator', label))
    }]
};
export const SolidVolumeArgumentRelationsGeneratorSchema = {
    profile: [claims, selectExactLabelSetMap(profiles), labelSets]
} as const;
export type SolidVolumeArgumentRelationsGeneratorConfig = ConfigFromSchema<typeof SolidVolumeArgumentRelationsGeneratorSchema>;
