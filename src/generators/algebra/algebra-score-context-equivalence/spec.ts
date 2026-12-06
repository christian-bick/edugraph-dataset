import {Area} from 'edugraph-ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

export const spec: GeneratorSpec = {
    generatorId: 'algebra-score-context-equivalence',
    generalLabels: [Area.AlgebraicExpression, Area.AlgebraicEquivalence]
};

export const AlgebraScoreContextEquivalenceGeneratorSchema = {} as const;
export type AlgebraScoreContextEquivalenceGeneratorConfig = ConfigFromSchema<typeof AlgebraScoreContextEquivalenceGeneratorSchema>;
