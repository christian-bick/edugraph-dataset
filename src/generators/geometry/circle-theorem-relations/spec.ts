import {Area, Scope} from 'edugraph-ts';
import {selectWeightedLabelSetMap} from '../../../lib/weighted-profiles.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const legacyChoices = [
    [[Area.ChordCenterRelation], 'chord-radius', 1],
    [[Area.InscribedAngleTheorem], 'central-inscribed', 1],
    [[Area.CircumscribedAngleTheorem], 'circumscribed', 1],
    [[Area.DiameterAngleTheorem], 'diameter-angle', 1],
    [[Area.TangentRadiusRelation], 'radius-tangent', 1],
    [[Area.CyclicQuadrilateralAngleTheorem, Area.InscribedAngleTheorem], 'cyclic-quadrilateral', 1]
] as const;
const angleLabels = [Area.DiameterAngleTheorem, Area.TriangleAngleSum, Area.AngleCalculation, Scope.DegreeScale] as const;
const tangentLabels = [Area.DiameterAngleTheorem, Area.TangentRadiusRelation] as const;
const choices = [...legacyChoices, [angleLabels, 'semicircle-angle', 1], [tangentLabels, 'diameter-tangent', 1]] as const;
const withoutAngle = [...legacyChoices.map(([labels]) => labels), tangentLabels] as const;
const withoutTangent = [...legacyChoices.map(([labels]) => labels), angleLabels] as const;
export const spec: GeneratorSpec = {generatorId: 'circle-theorem-relations', generalLabels: [],
    compatibility: [{id: 'preserve-cyclic-quadrilateral-hypotheses', dependencies: [
        {scope: 'target', label: Area.CyclicQuadrilateralAngleTheorem}, {scope: 'generator', label: Area.CyclicQuadrilateralAngleTheorem}],
    predicate: context => context.exact('target', Area.CyclicQuadrilateralAngleTheorem) === context.exact('generator', Area.CyclicQuadrilateralAngleTheorem)}]};
export const CircleTheoremRelationsGeneratorSchema = {
    relation: [[...new Set(choices.flatMap<string>(([labels]) => labels))], selectWeightedLabelSetMap(choices, {restrictions: [
        {whenAll: angleLabels, alternatives: [angleLabels]},
        {whenAll: tangentLabels, alternatives: [tangentLabels]},
        ...angleLabels.map(label => ({whenNone: [label], alternatives: withoutAngle})),
        ...tangentLabels.map(label => ({whenNone: [label], alternatives: withoutTangent}))
    ]}), choices.map(([labels]) => labels)]
} as const;
export type CircleTheoremRelationsGeneratorConfig = ConfigFromSchema<typeof CircleTheoremRelationsGeneratorSchema>;
