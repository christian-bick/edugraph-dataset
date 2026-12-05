import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {AngleEquationRelation} from '../../../types/problems.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const relations = [
    [[Area.SupplementaryAngles], 'supplementary'],
    [[Area.ComplementaryAngles], 'complementary'],
    [[Area.VerticalAngles], 'vertical'],
    [[Area.AdjacentAngles], 'adjacent']
] as const satisfies readonly (readonly [readonly Area[], AngleEquationRelation])[];

export const spec: GeneratorSpec = {
    generatorId: 'angle-equation-configurations',
    generalLabels: [Area.AngleCalculation, Area.Equation, Area.EquationSolving, Area.UnknownVariable, Scope.MultiStep, Scope.DegreeScale]
};

export const AngleEquationConfigurationsGeneratorSchema = {
    profile: [relations.flatMap(([labels]) => labels), selectExactLabelSetMap(relations), relations.map(([labels]) => labels)]
} as const;
export type AngleEquationConfigurationsGeneratorConfig = ConfigFromSchema<typeof AngleEquationConfigurationsGeneratorSchema>;
