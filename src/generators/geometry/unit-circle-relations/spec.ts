import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const functions = [[Area.Sine, 'sine'], [Area.Cosine, 'cosine'], [Area.Tangent, 'tangent']] as const;
const profiles = [
    [[Area.Angle, Area.Arc], {function: 'sine', relation: 'radian'}],
    ...functions.flatMap(([label, fn]) => [
        [[label, Area.Rotation, Area.FunctionDomain], {function: fn, relation: 'extension'}],
        [[label, Area.TrigonometricIdentities, Area.Rotation], {function: fn, relation: 'rotation'}],
        [[label, Area.TrigonometricIdentities, Area.Reflection], {function: fn, relation: 'reflection'}],
        [[label, label === Area.Cosine ? Area.EvenFunctionSymmetry : Area.OddFunctionSymmetry],
            {function: fn, relation: 'parity'}],
        [[label, Area.FunctionPeriodicity], {function: fn, relation: 'period'}]
    ] as const)
] as const;
const labels = profiles.map(([variant]) => variant);
const claims = [...new Set(labels.flat())];

export const spec: GeneratorSpec = {
    generatorId: 'unit-circle-relations',
    generalLabels: [Area.Circle, Scope.RadianScale],
    compatibility: [{
        id: 'preserve-unit-circle-operation',
        dependencies: claims.flatMap(label => [
            {scope: 'target' as const, label}, {scope: 'generator' as const, label}
        ]),
        predicate: context => claims.every(label => context.exact('target', label) === context.exact('generator', label))
    }]
};
export const UnitCircleRelationsGeneratorSchema = {
    profile: [claims, selectExactLabelSetMap(profiles), labels]
} as const;
export type UnitCircleRelationsGeneratorConfig = ConfigFromSchema<typeof UnitCircleRelationsGeneratorSchema>;
