import {Area} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const legacyRoles = [
    [[Area.UnknownVariable], 'particular-unknown'],
    [[Area.GeneralizedVariable], 'arbitrary-generalized-number']
] as const;
const roles = [...legacyRoles, [[Area.VaryingVariable], 'varying-quantity']] as const;

export const spec: GeneratorSpec = {
    generatorId: 'algebra-variable-models',
    generalLabels: [],
    compatibility: [{
        id: 'explicit-varying-quantity-role',
        dependencies: [{scope: 'generator', label: Area.VaryingVariable}, {scope: 'target', label: Area.VaryingVariable}],
        predicate: labels => !labels.exact('generator', Area.VaryingVariable) || labels.exact('target', Area.VaryingVariable)
    }]
};
export const AlgebraVariableModelsGeneratorSchema = {
    role: [[Area.UnknownVariable, Area.GeneralizedVariable, Area.VaryingVariable],
        selectExactLabelSetMap(roles), legacyRoles.map(([labels]) => labels)]
} as const;
export type AlgebraVariableModelsGeneratorConfig = ConfigFromSchema<typeof AlgebraVariableModelsGeneratorSchema>;
