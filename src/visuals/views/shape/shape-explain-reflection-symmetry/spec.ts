import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const abilities = [Ability.SpatialInterpretation, Ability.TextualArticulation];
const reflectionAreas = [Area.Reflection, Area.SymmetryRelation];

export const spec: ViewSpec = {
    viewId: 'shape-explain-reflection-symmetry',
    generalLabels: abilities,
    compatibility: [
        requireTargetLabels('explain-the-fixed-and-reflected-points', [
            Area.ShapeReflection, ...reflectionAreas, Scope.Foldable, ...abilities
        ]),
        {
            id: 'provided-whole-figure-reflection',
            dependencies: reflectionAreas.map(label => ({scope: 'generator' as const, label})),
            predicate: labels => reflectionAreas.every(label => labels.exact('generator', label))
        }
    ]
};

export const ShapeExplainReflectionSymmetryViewSchema = {} as const;
export type ShapeExplainReflectionSymmetryViewConfig = ConfigFromSchema<typeof ShapeExplainReflectionSymmetryViewSchema>;
