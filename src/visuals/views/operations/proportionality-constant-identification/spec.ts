import {Ability, Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../../lib/resolvers.ts';
import {requireTargetLabels} from '../../../../lib/target-policies.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const sources = [
    [[Scope.TabularAlgebraicRepresentation], 'table'],
    [[Scope.GraphicalAlgebraicRepresentation, Scope.CartesianCoordinateSystem], 'graph'],
    [[Scope.SymbolicAlgebraicRepresentation], 'equation'],
    [[Scope.BarModel], 'strip'],
    [[Scope.VerbalAlgebraicRepresentation], 'words']
] as const;
const alternatives = sources.map(([labels]) => labels);

export const spec: ViewSpec = {
    viewId: 'proportionality-constant-identification',
    generalLabels: [Ability.InformationExtraction],
    compatibility: [requireTargetLabels('direct-proportion-rate-identification', [Area.DirectProportionalDependence])]
};

export const ProportionalityConstantIdentificationViewSchema = {
    representation: [[...new Set(alternatives.flat())], selectExactLabelSetMap(sources), alternatives]
} as const;
export type ProportionalityConstantIdentificationViewConfig = ConfigFromSchema<
    typeof ProportionalityConstantIdentificationViewSchema
>;
