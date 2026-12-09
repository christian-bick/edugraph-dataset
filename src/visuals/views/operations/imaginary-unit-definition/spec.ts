import {Ability, Area, Scope} from 'edugraph-ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

export const spec: ViewSpec = {
    viewId: 'imaginary-unit-definition',
    generalLabels: [Ability.ConceptSpecification],
    compatibility: [requireTargetLabels('imaginary-unit-definition', [Area.ComplexNumberStructure, Scope.ComplexNumbers, Ability.ConceptSpecification])]
};
export const ImaginaryUnitDefinitionViewSchema = {} as const;
export type ImaginaryUnitDefinitionViewConfig = ConfigFromSchema<typeof ImaginaryUnitDefinitionViewSchema>;
