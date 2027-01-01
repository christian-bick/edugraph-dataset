import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';
import {netConstructionEvidence} from '../polyhedral-net-view-policy.ts';

const claims = [Scope.GeometricNet, Ability.SpatialInterpretation, Ability.ConceptClassification];

export const spec: ViewSpec = {
    viewId: 'solid-from-net',
    generalLabels: claims,
    compatibility: [requireTargetLabels('identify-a-closed-solid-from-its-net', [Area.ShapeDecomposition, ...claims]),
        netConstructionEvidence]
};

export const SolidFromNetViewSchema = {} as const;
export type SolidFromNetViewConfig = ConfigFromSchema<typeof SolidFromNetViewSchema>;
