import {Area} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const choices = [
    [[Area.NumericFunction], 'classify'],
    [[Area.NumericFunction, Area.OrderedCoordinatePair], 'coordinates'],
    [[Area.NumericFunction, Area.FunctionDomain, Area.FunctionRange], 'domain-range'],
    [[Area.FunctionCorrespondence, Area.FunctionDomain, Area.FunctionCodomain], 'set-classification'],
    [[Area.NumericFunction, Area.OrderedCoordinatePair, Area.Equation, Area.RelationSatisfaction], 'graph-equation']
] as const;
const alternatives = choices.map(([labels]) => labels);

export const spec: GeneratorSpec = {
    generatorId: 'function-correspondences',
    generalLabels: [],
    compatibility: [{
        id: 'preserve-set-and-equation-contexts',
        dependencies: [Area.FunctionCodomain, Area.RelationSatisfaction].flatMap(label =>
            [{scope: 'target' as const, label}, {scope: 'generator' as const, label}]),
        predicate: context => [Area.FunctionCodomain, Area.RelationSatisfaction].every(label =>
            context.exact('target', label) === context.exact('generator', label))
    }]
};

export const FunctionCorrespondencesGeneratorSchema = {
    correspondence: [[...new Set(alternatives.flat())], selectExactLabelSetMap(choices), alternatives]
} as const;
export type FunctionCorrespondencesGeneratorConfig = ConfigFromSchema<typeof FunctionCorrespondencesGeneratorSchema>;
