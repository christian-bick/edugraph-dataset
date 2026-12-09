import {Area} from 'edugraph-ts';
import {selectWeightedLabelSetMap} from '../../../lib/weighted-profiles.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const choices = [
    [[Area.ChordCenterRelation], 'chord-radius', 1],
    [[Area.InscribedAngleTheorem], 'central-inscribed', 1],
    [[Area.CircumscribedAngleTheorem], 'circumscribed', 1],
    [[Area.DiameterAngleTheorem], 'diameter-angle', 1],
    [[Area.TangentRadiusRelation], 'radius-tangent', 1],
    [[Area.CyclicQuadrilateralAngleTheorem, Area.InscribedAngleTheorem], 'cyclic-quadrilateral', 1]
] as const;
export const spec: GeneratorSpec = {generatorId: 'circle-theorem-relations', generalLabels: [],
    compatibility: [{id: 'preserve-cyclic-quadrilateral-hypotheses', dependencies: [
        {scope: 'target', label: Area.CyclicQuadrilateralAngleTheorem}, {scope: 'generator', label: Area.CyclicQuadrilateralAngleTheorem}],
    predicate: context => context.exact('target', Area.CyclicQuadrilateralAngleTheorem) === context.exact('generator', Area.CyclicQuadrilateralAngleTheorem)}]};
export const CircleTheoremRelationsGeneratorSchema = {
    relation: [[...new Set(choices.flatMap<string>(([labels]) => labels))], selectWeightedLabelSetMap(choices), choices.map(([labels]) => labels)]
} as const;
export type CircleTheoremRelationsGeneratorConfig = ConfigFromSchema<typeof CircleTheoremRelationsGeneratorSchema>;
